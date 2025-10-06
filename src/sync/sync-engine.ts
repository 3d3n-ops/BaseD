/**
 * Core Sync Engine
 * Orchestrates synchronization between local IndexedDB and cloud providers
 */

import { 
  SyncConfig, 
  SyncOperation, 
  SyncResult, 
  SyncStatus, 
  CloudChange,
  SyncEvents,
  SyncEventListener,
  Conflict
} from './types';
import { SupabaseAdapter } from './adapters/supabase-adapter';
import { SyncStateManager } from './sync-state-manager';
import { DefaultConflictResolver, CustomConflictResolver } from './conflict-resolver';

export class SyncEngine {
  private config: SyncConfig | null = null;
  private adapter: SupabaseAdapter | null = null;
  private stateManager: SyncStateManager;
  private conflictResolver: DefaultConflictResolver | CustomConflictResolver;
  private eventListeners = new Map<keyof SyncEvents, Set<SyncEventListener<any>>>();
  private syncInterval: NodeJS.Timeout | null = null;
  private isOnline = navigator.onLine;

  constructor(private dbName: string) {
    this.stateManager = new SyncStateManager(dbName);
    this.conflictResolver = new DefaultConflictResolver();
    
    // Listen for online/offline events
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
  }

  async initialize(): Promise<void> {
    await this.stateManager.initialize();
  }

  async enableSync(config: SyncConfig): Promise<void> {
    this.config = config;
    
    // Initialize the appropriate adapter
    switch (config.provider) {
      case 'supabase':
        this.adapter = new SupabaseAdapter(config.credentials);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${config.provider}`);
    }

    // Connect to cloud provider
    await this.adapter.connect();
    
    // Set up real-time subscriptions if enabled
    if (config.realtime) {
      this.setupRealtimeSync();
    }

    // Start periodic sync if interval is specified
    if (config.syncInterval && config.syncInterval > 0) {
      this.startPeriodicSync(config.syncInterval);
    }

    this.emit('sync:status', 'idle');
  }

  async disableSync(): Promise<void> {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.adapter) {
      await this.adapter.disconnect();
      this.adapter = null;
    }

    this.config = null;
    this.emit('sync:status', 'idle');
  }

  async syncStore(storeName: string): Promise<SyncResult> {
    if (!this.config || !this.adapter) {
      throw new Error('Sync not enabled');
    }

    if (!this.isOnline) {
      this.emit('sync:offline');
      throw new Error('Cannot sync while offline');
    }

    this.stateManager.setStatus('syncing');
    this.emit('sync:started', storeName);
    this.emit('sync:status', 'syncing');

    try {
      // Get pending operations for this store
      const pendingOperations = await this.stateManager.getPendingOperations(storeName);
      
      // Perform sync
      const result = await this.adapter.sync(pendingOperations);
      
      // Update operation statuses
      for (const operation of result.operations) {
        const updates: Partial<SyncOperation> = {
          status: operation.status
        };
        if (operation.error) {
          updates.error = operation.error;
        }
        await this.stateManager.updateOperation(operation.id, updates);
      }

      // Handle conflicts
      for (const conflict of result.conflicts) {
        await this.handleConflict(conflict);
      }

      // Update sync metadata
      const metadata = await this.stateManager.getMetadata(storeName);
      if (metadata) {
        metadata.lastSyncTimestamp = Date.now();
        metadata.pendingOperations = pendingOperations.length - result.operations.length;
        await this.stateManager.setMetadata(storeName, metadata);
      }

      this.stateManager.setStatus('idle');
      this.emit('sync:completed', storeName, result);
      this.emit('sync:status', 'idle');

      return result;
    } catch (error) {
      this.stateManager.setStatus('error');
      this.emit('sync:failed', storeName, {
        operationId: 'sync',
        message: `Sync failed: ${error}`,
        code: 'SYNC_ERROR',
        timestamp: Date.now(),
        retryable: true
      });
      this.emit('sync:status', 'error');
      throw error;
    }
  }

  async syncAll(): Promise<SyncResult[]> {
    if (!this.config) {
      throw new Error('Sync not enabled');
    }

    const results: SyncResult[] = [];
    
    for (const storeConfig of this.config.stores) {
      try {
        const result = await this.syncStore(storeConfig.storeName);
        results.push(result);
      } catch (error) {
        console.error(`Failed to sync store ${storeConfig.storeName}:`, error);
      }
    }

    return results;
  }

  async addOperation(operation: Omit<SyncOperation, 'id' | 'timestamp' | 'retryCount' | 'status'>): Promise<void> {
    const fullOperation: SyncOperation = {
      ...operation,
      id: this.generateOperationId(),
      timestamp: Date.now(),
      retryCount: 0,
      status: 'pending'
    };

    await this.stateManager.addOperation(fullOperation);

    // Try to sync immediately if online
    if (this.isOnline && this.adapter) {
      try {
        await this.syncStore(operation.storeName);
      } catch (error) {
        console.warn('Failed to sync immediately:', error);
      }
    }
  }

  getStatus(): SyncStatus {
    return this.stateManager.getStatus();
  }

  isSyncEnabled(): boolean {
    return this.config !== null && this.adapter !== null;
  }

  // Event system
  on<T extends keyof SyncEvents>(event: T, listener: SyncEventListener<T>): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(listener);
  }

  off<T extends keyof SyncEvents>(event: T, listener: SyncEventListener<T>): void {
    this.eventListeners.get(event)?.delete(listener);
  }

  private emit<T extends keyof SyncEvents>(event: T, ...args: Parameters<SyncEvents[T]>): void {
    this.eventListeners.get(event)?.forEach(listener => {
      try {
        (listener as any)(...args);
      } catch (error) {
        console.error(`Error in sync event listener for ${event}:`, error);
      }
    });
  }

  private setupRealtimeSync(): void {
    if (!this.adapter) return;

    this.adapter.subscribe((changes: CloudChange[]) => {
      this.handleCloudChanges(changes);
    });
  }

  private async handleCloudChanges(changes: CloudChange[]): Promise<void> {
    if (!this.config) return;

    for (const change of changes) {
      // Find the store configuration for this collection
      const storeConfig = this.config.stores.find(
        store => store.cloudCollection === change.collection
      );

      if (!storeConfig) continue;

      // Apply the change to local IndexedDB
      try {
        await this.applyCloudChange(storeConfig.storeName, change);
      } catch (error) {
        console.error('Failed to apply cloud change:', error);
      }
    }
  }

  private async applyCloudChange(storeName: string, change: CloudChange): Promise<void> {
    // This would integrate with the main BasedDB instance
    // For now, we'll just log the change
    console.log(`Applying cloud change to store ${storeName}:`, change);
    
    // TODO: Integrate with BasedDB instance to apply changes
    // This would require access to the BasedDB instance and its methods
  }

  private async handleConflict(conflict: Conflict): Promise<void> {
    this.emit('sync:conflict', conflict);

    if (this.conflictResolver.canResolve(conflict.strategy)) {
      try {
        const resolvedData = await this.conflictResolver.resolve(conflict);
        conflict.resolved = true;
        conflict.resolvedData = resolvedData;
        
        // Apply resolved data
        // TODO: Apply to local IndexedDB
        console.log('Conflict resolved:', conflict);
      } catch (error) {
        console.error('Failed to resolve conflict:', error);
      }
    } else {
      // Manual resolution required
      console.log('Manual conflict resolution required:', conflict);
    }
  }

  private startPeriodicSync(interval: number): void {
    this.syncInterval = setInterval(async () => {
      if (this.isOnline && this.isSyncEnabled()) {
        try {
          await this.syncAll();
        } catch (error) {
          console.error('Periodic sync failed:', error);
        }
      }
    }, interval);
  }

  private handleOnline(): void {
    this.isOnline = true;
    this.emit('sync:online');
    
    // Trigger sync when coming back online
    if (this.isSyncEnabled()) {
      this.syncAll().catch(error => {
        console.error('Failed to sync after coming online:', error);
      });
    }
  }

  private handleOffline(): void {
    this.isOnline = false;
    this.emit('sync:offline');
  }

  private generateOperationId(): string {
    return `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async close(): Promise<void> {
    await this.disableSync();
    await this.stateManager.close();
  }
}

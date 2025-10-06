/**
 * Sync State Manager
 * Manages sync state, metadata, and operation queue
 */

import { 
  SyncStatus, 
  SyncMetadata, 
  SyncOperation, 
  SyncStateManager as ISyncStateManager 
} from './types';

export class SyncStateManager implements ISyncStateManager {
  private status: SyncStatus = 'idle';
  private metadata = new Map<string, SyncMetadata>();
  private operations = new Map<string, SyncOperation>();
  private db: IDBDatabase | null = null;

  constructor(private dbName: string) {}

  async initialize(): Promise<void> {
    await this.openDatabase();
    await this.loadMetadata();
    await this.loadOperations();
  }

  getStatus(): SyncStatus {
    return this.status;
  }

  setStatus(status: SyncStatus): void {
    this.status = status;
  }

  async getMetadata(storeName: string): Promise<SyncMetadata | null> {
    return this.metadata.get(storeName) || null;
  }

  async setMetadata(storeName: string, metadata: SyncMetadata): Promise<void> {
    this.metadata.set(storeName, metadata);
    await this.saveMetadata(storeName, metadata);
  }

  async addOperation(operation: SyncOperation): Promise<void> {
    this.operations.set(operation.id, operation);
    await this.saveOperation(operation);
  }

  async getPendingOperations(storeName?: string): Promise<SyncOperation[]> {
    const operations = Array.from(this.operations.values());
    
    if (storeName) {
      return operations.filter(op => 
        op.storeName === storeName && 
        (op.status === 'pending' || op.status === 'failed')
      );
    }
    
    return operations.filter(op => 
      op.status === 'pending' || op.status === 'failed'
    );
  }

  async updateOperation(operationId: string, updates: Partial<SyncOperation>): Promise<void> {
    const operation = this.operations.get(operationId);
    if (operation) {
      const updatedOperation = { ...operation, ...updates };
      this.operations.set(operationId, updatedOperation);
      await this.saveOperation(updatedOperation);
    }
  }

  async removeOperation(operationId: string): Promise<void> {
    this.operations.delete(operationId);
    await this.deleteOperation(operationId);
  }

  async clearOperations(storeName?: string): Promise<void> {
    if (storeName) {
      const operationsToRemove = Array.from(this.operations.values())
        .filter(op => op.storeName === storeName);
      
      for (const op of operationsToRemove) {
        this.operations.delete(op.id);
        await this.deleteOperation(op.id);
      }
    } else {
      this.operations.clear();
      await this.clearAllOperations();
    }
  }

  private async openDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(`${this.dbName}_sync`, 1);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create metadata store
        if (!db.objectStoreNames.contains('sync_metadata')) {
          db.createObjectStore('sync_metadata', { keyPath: 'storeName' });
        }
        
        // Create operations store
        if (!db.objectStoreNames.contains('sync_operations')) {
          db.createObjectStore('sync_operations', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onerror = () => {
        reject(new Error(`Failed to open sync database: ${request.error?.message}`));
      };
    });
  }

  private async loadMetadata(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('sync_metadata', 'readonly');
      const store = transaction.objectStore('sync_metadata');
      const request = store.getAll();

      request.onsuccess = () => {
        const metadataList = request.result as SyncMetadata[];
        metadataList.forEach(metadata => {
          this.metadata.set(metadata.storeName, metadata);
        });
        resolve();
      };

      request.onerror = () => {
        reject(new Error(`Failed to load metadata: ${request.error?.message}`));
      };
    });
  }

  private async loadOperations(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('sync_operations', 'readonly');
      const store = transaction.objectStore('sync_operations');
      const request = store.getAll();

      request.onsuccess = () => {
        const operations = request.result as SyncOperation[];
        operations.forEach(operation => {
          this.operations.set(operation.id, operation);
        });
        resolve();
      };

      request.onerror = () => {
        reject(new Error(`Failed to load operations: ${request.error?.message}`));
      };
    });
  }

  private async saveMetadata(storeName: string, metadata: SyncMetadata): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('sync_metadata', 'readwrite');
      const store = transaction.objectStore('sync_metadata');
      const request = store.put(metadata);

      request.onsuccess = () => resolve();
      request.onerror = () => {
        reject(new Error(`Failed to save metadata: ${request.error?.message}`));
      };
    });
  }

  private async saveOperation(operation: SyncOperation): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('sync_operations', 'readwrite');
      const store = transaction.objectStore('sync_operations');
      const request = store.put(operation);

      request.onsuccess = () => resolve();
      request.onerror = () => {
        reject(new Error(`Failed to save operation: ${request.error?.message}`));
      };
    });
  }

  private async deleteOperation(operationId: string): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('sync_operations', 'readwrite');
      const store = transaction.objectStore('sync_operations');
      const request = store.delete(operationId);

      request.onsuccess = () => resolve();
      request.onerror = () => {
        reject(new Error(`Failed to delete operation: ${request.error?.message}`));
      };
    });
  }

  private async clearAllOperations(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('sync_operations', 'readwrite');
      const store = transaction.objectStore('sync_operations');
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => {
        reject(new Error(`Failed to clear operations: ${request.error?.message}`));
      };
    });
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

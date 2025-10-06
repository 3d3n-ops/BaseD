/**
 * Supabase Cloud Adapter
 * Handles synchronization with Supabase backend
 */

// Note: @supabase/supabase-js will be installed as a dependency
// For now, we'll use a placeholder type
type SupabaseClient = any;

import { 
  CloudAdapter, 
  CloudCredentials, 
  SyncOperation, 
  SyncResult, 
  CloudChange,
  SyncError,
  Conflict
} from '../types';

export class SupabaseAdapter implements CloudAdapter {
  private client: SupabaseClient | null = null;
  private credentials: CloudCredentials | null = null;
  private subscriptions = new Map<string, any>();
  private isConnectedFlag = false;

  constructor(credentials: CloudCredentials) {
    this.credentials = credentials;
  }

  async connect(): Promise<void> {
    if (!this.credentials) {
      throw new Error('Supabase credentials not provided');
    }

    // TODO: Replace with actual Supabase client when dependency is installed
    // this.client = createClient(
    //   this.credentials.url,
    //   this.credentials.anonKey,
    //   {
    //     auth: {
    //       persistSession: false
    //     },
    //     realtime: {
    //       params: {
    //         eventsPerSecond: 10
    //       }
    //     }
    //   }
    // );
    
    // Placeholder implementation
    this.client = {
      from: (table: string) => ({
        select: (columns: string) => ({
          limit: (count: number) => ({
            single: () => Promise.resolve({ data: null, error: null })
          }),
          eq: (column: string, value: any) => ({
            single: () => Promise.resolve({ data: null, error: null })
          })
        }),
        insert: (data: any) => Promise.resolve({ data: null, error: null }),
        update: (data: any) => ({
          eq: (column: string, value: any) => Promise.resolve({ data: null, error: null })
        }),
        delete: () => ({
          eq: (column: string, value: any) => Promise.resolve({ data: null, error: null })
        }),
        upsert: (data: any) => Promise.resolve({ data: null, error: null })
      }),
      channel: (name: string) => ({
        on: (event: string, filter: any, callback: (payload: any) => void) => ({
          subscribe: () => ({ unsubscribe: () => {} })
        })
      })
    };

    // Test connection
    try {
      const { data, error } = await this.client.from('_sync_health').select('*').limit(1);
      if (error && error.code !== 'PGRST116') { // Table doesn't exist is OK
        throw error;
      }
      this.isConnectedFlag = true;
    } catch (error) {
      this.isConnectedFlag = false;
      throw new Error(`Failed to connect to Supabase: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    // Unsubscribe from all real-time subscriptions
    for (const [key, subscription] of this.subscriptions) {
      await subscription.unsubscribe();
    }
    this.subscriptions.clear();
    
    this.client = null;
    this.isConnectedFlag = false;
  }

  async sync(operations: SyncOperation[]): Promise<SyncResult> {
    if (!this.client) {
      throw new Error('Supabase client not connected');
    }

    const result: SyncResult = {
      success: true,
      operations: [],
      conflicts: [],
      errors: []
    };

    // Group operations by store/collection
    const operationsByCollection = this.groupOperationsByCollection(operations);

    for (const [collection, ops] of operationsByCollection) {
      try {
        const collectionResult = await this.syncCollection(collection, ops);
        
        result.operations.push(...collectionResult.operations);
        result.conflicts.push(...collectionResult.conflicts);
        result.errors.push(...collectionResult.errors);
        
        if (collectionResult.errors.length > 0) {
          result.success = false;
        }
      } catch (error) {
        const syncError: SyncError = {
          operationId: ops[0]?.id || 'unknown',
          message: `Failed to sync collection ${collection}: ${error}`,
          code: 'SYNC_ERROR',
          timestamp: Date.now(),
          retryable: true
        };
        result.errors.push(syncError);
        result.success = false;
      }
    }

    return result;
  }

  subscribe(callback: (changes: CloudChange[]) => void): void {
    if (!this.client) {
      throw new Error('Supabase client not connected');
    }

    // Subscribe to all tables for real-time updates
    const subscription = this.client
      .channel('baseddb-sync')
      .on('postgres_changes', 
        { event: '*', schema: 'public' }, 
        (payload: any) => {
          const change: CloudChange = {
            id: payload.new?.id || payload.old?.id || 'unknown',
            collection: payload.table,
            operation: this.mapSupabaseEvent(payload.eventType),
            data: payload.new || payload.old,
            timestamp: Date.now(),
            source: 'cloud'
          };
          callback([change]);
        }
      )
      .subscribe();

    this.subscriptions.set('main', subscription);
  }

  unsubscribe(): void {
    const subscription = this.subscriptions.get('main');
    if (subscription) {
      subscription.unsubscribe();
      this.subscriptions.delete('main');
    }
  }

  isConnected(): boolean {
    return this.isConnectedFlag && this.client !== null;
  }

  async getLastSyncTimestamp(storeName: string): Promise<number> {
    if (!this.client) {
      throw new Error('Supabase client not connected');
    }

    try {
      const { data, error } = await this.client
        .from('_sync_metadata')
        .select('last_sync_timestamp')
        .eq('store_name', storeName)
        .single();

      if (error) {
        return 0;
      }

      return data?.last_sync_timestamp || 0;
    } catch {
      return 0;
    }
  }

  async setLastSyncTimestamp(storeName: string, timestamp: number): Promise<void> {
    if (!this.client) {
      throw new Error('Supabase client not connected');
    }

    try {
      await this.client
        .from('_sync_metadata')
        .upsert({
          store_name: storeName,
          last_sync_timestamp: timestamp,
          updated_at: new Date().toISOString()
        });
    } catch (error) {
      console.warn('Failed to update sync timestamp:', error);
    }
  }

  private groupOperationsByCollection(operations: SyncOperation[]): Map<string, SyncOperation[]> {
    const grouped = new Map<string, SyncOperation[]>();
    
    for (const op of operations) {
      // Map store name to collection name (for now, use store name directly)
      const collection = op.storeName;
      if (!grouped.has(collection)) {
        grouped.set(collection, []);
      }
      grouped.get(collection)!.push(op);
    }
    
    return grouped;
  }

  private async syncCollection(collection: string, operations: SyncOperation[]): Promise<{
    operations: SyncOperation[];
    conflicts: Conflict[];
    errors: SyncError[];
  }> {
    const result = {
      operations: [] as SyncOperation[],
      conflicts: [] as Conflict[],
      errors: [] as SyncError[]
    };

    for (const operation of operations) {
      try {
        const updatedOp = { ...operation, status: 'syncing' as const };
        result.operations.push(updatedOp);

        switch (operation.type) {
          case 'create':
            await this.handleCreate(collection, operation);
            break;
          case 'update':
            await this.handleUpdate(collection, operation);
            break;
          case 'delete':
            await this.handleDelete(collection, operation);
            break;
          case 'batch':
            await this.handleBatch(collection, operation);
            break;
        }

        (updatedOp as any).status = 'completed';
      } catch (error) {
        const syncError: SyncError = {
          operationId: operation.id,
          message: `Failed to sync operation: ${error}`,
          code: 'OPERATION_ERROR',
          timestamp: Date.now(),
          retryable: true
        };
        result.errors.push(syncError);
        operation.status = 'failed';
        operation.error = syncError.message;
      }
    }

    return result;
  }

  private async handleCreate(collection: string, operation: SyncOperation): Promise<void> {
    if (!this.client || !operation.data) return;

    const { error } = await this.client
      .from(collection)
      .insert(this.transformDataForSupabase(operation.data));

    if (error) {
      throw new Error(`Create failed: ${error.message}`);
    }
  }

  private async handleUpdate(collection: string, operation: SyncOperation): Promise<void> {
    if (!this.client || !operation.data || !operation.key) return;

    const { error } = await this.client
      .from(collection)
      .update(this.transformDataForSupabase(operation.data))
      .eq('id', operation.key);

    if (error) {
      throw new Error(`Update failed: ${error.message}`);
    }
  }

  private async handleDelete(collection: string, operation: SyncOperation): Promise<void> {
    if (!this.client || !operation.key) return;

    const { error } = await this.client
      .from(collection)
      .delete()
      .eq('id', operation.key);

    if (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
  }

  private async handleBatch(collection: string, operation: SyncOperation): Promise<void> {
    if (!this.client || !operation.data) return;

    const { error } = await this.client
      .from(collection)
      .upsert(this.transformDataForSupabase(operation.data));

    if (error) {
      throw new Error(`Batch operation failed: ${error.message}`);
    }
  }

  private transformDataForSupabase(data: any): any {
    // Add Supabase-specific fields
    const transformed = { ...data };
    
    if (!transformed.created_at) {
      transformed.created_at = new Date().toISOString();
    }
    if (!transformed.updated_at) {
      transformed.updated_at = new Date().toISOString();
    }

    return transformed;
  }

  private mapSupabaseEvent(eventType: string): 'insert' | 'update' | 'delete' {
    switch (eventType) {
      case 'INSERT':
        return 'insert';
      case 'UPDATE':
        return 'update';
      case 'DELETE':
        return 'delete';
      default:
        return 'update';
    }
  }
}

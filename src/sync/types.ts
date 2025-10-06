/**
 * Sync Engine Types and Interfaces
 * Core types for cloud synchronization functionality
 */

export type SyncStatus = 'idle' | 'syncing' | 'conflict' | 'offline' | 'error';
export type SyncDirection = 'local-to-cloud' | 'cloud-to-local' | 'bidirectional';
export type ConflictStrategy = 'last-write-wins' | 'field-level-merge' | 'manual' | 'custom';

export interface SyncOperation {
  id: string;
  type: 'create' | 'update' | 'delete' | 'batch';
  storeName: string;
  key?: IDBValidKey;
  data?: any;
  timestamp: number;
  retryCount: number;
  status: 'pending' | 'syncing' | 'completed' | 'failed';
  error?: string;
}

export interface SyncResult {
  success: boolean;
  operations: SyncOperation[];
  conflicts: Conflict[];
  errors: SyncError[];
}

export interface Conflict {
  id: string;
  storeName: string;
  key: IDBValidKey;
  localData: any;
  cloudData: any;
  timestamp: number;
  strategy: ConflictStrategy;
  resolved?: boolean;
  resolvedData?: any;
}

export interface SyncError {
  operationId: string;
  message: string;
  code: string;
  timestamp: number;
  retryable: boolean;
}

export interface SyncMetadata {
  storeName: string;
  lastSyncTimestamp: number;
  syncVersion: number;
  conflictCount: number;
  pendingOperations: number;
  lastError?: SyncError;
  cloudCollection: string;
  syncDirection: SyncDirection;
}

export interface CloudCredentials {
  url: string;
  anonKey: string;
  serviceKey?: string;
  jwt?: string;
}

export interface SyncConfig {
  provider: 'supabase' | 'firebase' | 'convex';
  credentials: CloudCredentials;
  stores: StoreSyncConfig[];
  conflictResolution: ConflictStrategy;
  syncInterval?: number;
  realtime?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}

export interface StoreSyncConfig {
  storeName: string;
  cloudCollection: string;
  syncDirection: SyncDirection;
  conflictResolution?: ConflictStrategy;
  filters?: SyncFilter[];
  transform?: {
    localToCloud?: (data: any) => any;
    cloudToLocal?: (data: any) => any;
  };
}

export interface SyncFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin';
  value: any;
}

export interface CloudChange {
  id: string;
  collection: string;
  operation: 'insert' | 'update' | 'delete';
  data: any;
  timestamp: number;
  source: 'local' | 'cloud';
}

export interface SyncEvents {
  'sync:started': (storeName: string) => void;
  'sync:completed': (storeName: string, result: SyncResult) => void;
  'sync:failed': (storeName: string, error: SyncError) => void;
  'sync:conflict': (conflict: Conflict) => void;
  'sync:status': (status: SyncStatus) => void;
  'sync:offline': () => void;
  'sync:online': () => void;
}

export type SyncEventListener<T extends keyof SyncEvents> = SyncEvents[T];

// Cloud Adapter Interface
export interface CloudAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  sync(operations: SyncOperation[]): Promise<SyncResult>;
  subscribe(callback: (changes: CloudChange[]) => void): void;
  unsubscribe(): void;
  isConnected(): boolean;
  getLastSyncTimestamp(storeName: string): Promise<number>;
  setLastSyncTimestamp(storeName: string, timestamp: number): Promise<void>;
}

// Conflict Resolver Interface
export interface ConflictResolver {
  resolve(conflict: Conflict): Promise<any>;
  canResolve(strategy: ConflictStrategy): boolean;
}

// Sync State Manager Interface
export interface SyncStateManager {
  getStatus(): SyncStatus;
  setStatus(status: SyncStatus): void;
  getMetadata(storeName: string): Promise<SyncMetadata | null>;
  setMetadata(storeName: string, metadata: SyncMetadata): Promise<void>;
  addOperation(operation: SyncOperation): Promise<void>;
  getPendingOperations(storeName?: string): Promise<SyncOperation[]>;
  updateOperation(operationId: string, updates: Partial<SyncOperation>): Promise<void>;
  removeOperation(operationId: string): Promise<void>;
  clearOperations(storeName?: string): Promise<void>;
}

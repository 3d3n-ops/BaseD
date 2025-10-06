/**
 * BasedDB - A modern TypeScript wrapper for IndexedDB
 * Provides a clean, type-safe API for client-side database operations
 * with cloud synchronization capabilities (beta STILL IN DEVELOPMENT--as of 10/6/25)
 */

export interface BasedDBConfig {
  name: string;
  version?: number;
  stores?: StoreConfig[];
}

export interface StoreConfig {
  name: string;
  keyPath?: string | string[];
  autoIncrement?: boolean;
  indexes?: IndexConfig[];
}

export interface IndexConfig {
  name: string;
  keyPath: string | string[];
  unique?: boolean;
  multiEntry?: boolean;
}

export interface QueryOptions {
  index?: string;
  range?: IDBKeyRange;
  direction?: IDBCursorDirection;
  limit?: number;
  offset?: number;
}

export interface BasedDBEvents {
  'opened': () => void;
  'closed': () => void;
  'error': (error: Error) => void;
  'upgradeneeded': (event: IDBVersionChangeEvent) => void;
}

export type EventListener<T extends keyof BasedDBEvents> = BasedDBEvents[T];

// Sync types are available in beta - see sync/ directory

/**
 * BasedDB - Enhanced IndexedDB wrapper with TypeScript support
 */
export class BasedDB {
  private dbName: string;
  private version: number;
  private db: IDBDatabase | null = null;
  private isConnected = false;
  private eventListeners = new Map<keyof BasedDBEvents, Set<EventListener<any>>>();
  private storeConfigs = new Map<string, StoreConfig>();

  constructor(config: BasedDBConfig) {
    this.dbName = config.name;
    this.version = config.version ?? 1;
    
    if (config.stores) {
      config.stores.forEach(store => {
        this.storeConfigs.set(store.name, store);
      });
    }
  }

  /**
   * Opens the database connection
   */
  async open(): Promise<void> {
    if (this.isConnected) {
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        this.handleUpgrade(db, event);
        this.emit('upgradeneeded', event);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.isConnected = true;
        this.emit('opened');
        resolve();
      };

      request.onerror = () => {
        const error = new Error(`Failed to open database: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Closes the database connection
   */
  async close(): Promise<void> {
    if (!this.isConnected || !this.db) {
      return;
    }

    this.db.close();
    this.db = null;
    this.isConnected = false;
    this.emit('closed');
  }

  /**
   * Inserts a new record into the specified store
   */
  async insert<T = any>(storeName: string, value: T): Promise<IDBValidKey> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.add(value);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        const error = new Error(`Failed to insert record: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Retrieves a record by key
   */
  async get<T = any>(storeName: string, key: IDBValidKey): Promise<T | undefined> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        const error = new Error(`Failed to get record: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Updates an existing record
   */
  async update<T = any>(storeName: string, key: IDBValidKey, value: T): Promise<IDBValidKey> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const objectStore = transaction.objectStore(storeName);
      
      // Ensure the value has the correct key if using keyPath
      const valueWithKey = { ...value as any, [objectStore.keyPath as string]: key };
      const request = objectStore.put(valueWithKey);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        const error = new Error(`Failed to update record: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Deletes a record by key
   */
  async delete(storeName: string, key: IDBValidKey): Promise<void> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => {
        const error = new Error(`Failed to delete record: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Retrieves all records from a store
   */
  async getAll<T = any>(storeName: string, options?: QueryOptions): Promise<T[]> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      let objectStore = transaction.objectStore(storeName);

      // Use index if specified
      let request: IDBRequest;
      if (options?.index) {
        const index = objectStore.index(options.index);
        request = index.getAll(options?.range, options?.limit);
      } else {
        request = objectStore.getAll(options?.range, options?.limit);
      }

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        const error = new Error(`Failed to get all records: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Counts records in a store
   */
  async count(storeName: string, range?: IDBKeyRange): Promise<number> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.count(range);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        const error = new Error(`Failed to count records: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Clears all records from a store
   */
  async clear(storeName: string): Promise<void> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => {
        const error = new Error(`Failed to clear store: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Queries records with advanced filtering
   */
  async query<T = any>(
    storeName: string, 
    options: QueryOptions = {}
  ): Promise<T[]> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      let objectStore = transaction.objectStore(storeName);

      // Use index if specified
      let request: IDBRequest<IDBCursorWithValue | null>;
      if (options.index) {
        const index = objectStore.index(options.index);
        request = index.openCursor(options.range, options.direction);
      } else {
        request = objectStore.openCursor(options.range, options.direction);
      }

      const results: T[] = [];

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          results.push(cursor.value);
          
          // Apply limit and offset
          if (options.limit && results.length >= options.limit) {
            resolve(results);
            return;
          }
          
          cursor.continue();
        } else {
          resolve(results);
        }
      };

      request.onerror = () => {
        const error = new Error(`Failed to query records: ${request.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Executes multiple operations in a transaction
   */
  async transaction<T>(
    storeNames: string | string[],
    operations: (transaction: IDBTransaction) => T | Promise<T>
  ): Promise<T> {
    this.ensureConnected();
    
    const stores = Array.isArray(storeNames) ? storeNames : [storeNames];
    stores.forEach(store => this.ensureStoreExists(store));

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(stores, 'readwrite');
      
      transaction.oncomplete = () => {
        try {
          const result = operations(transaction);
          if (result instanceof Promise) {
            result.then(resolve).catch(reject);
          } else {
            resolve(result);
          }
        } catch (error) {
          reject(error);
        }
      };
      
      transaction.onerror = () => {
        const error = new Error(`Transaction failed: ${transaction.error?.message}`);
        this.emit('error', error);
        reject(error);
      };
    });
  }

  /**
   * Creates an index on a store
   */
  async createIndex(
    storeName: string, 
    indexName: string, 
    keyPath: string | string[], 
    options: IDBIndexParameters = {}
  ): Promise<void> {
    this.ensureConnected();
    this.ensureStoreExists(storeName);

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'versionchange');
      const objectStore = transaction.objectStore(storeName);
      
      try {
        objectStore.createIndex(indexName, keyPath, options);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => {
          const error = new Error(`Failed to create index: ${transaction.error?.message}`);
          this.emit('error', error);
          reject(error);
        };
      } catch (error) {
        reject(new Error(`Failed to create index: ${error}`));
      }
    });
  }

  /**
   * Gets connection status
   */
  get connected(): boolean {
    return this.isConnected;
  }

  /**
   * Gets database name
   */
  get name(): string {
    return this.dbName;
  }

  /**
   * Gets database version
   */
  get dbVersion(): number {
    return this.version;
  }

  // Cloud sync methods are available in beta - see sync/ directory

  /**
   * Event listener management
   */
  on<T extends keyof BasedDBEvents>(event: T, listener: EventListener<T>): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(listener);
  }

  off<T extends keyof BasedDBEvents>(event: T, listener: EventListener<T>): void {
    this.eventListeners.get(event)?.delete(listener);
  }

  private emit<T extends keyof BasedDBEvents>(event: T, ...args: Parameters<BasedDBEvents[T]>): void {
    this.eventListeners.get(event)?.forEach(listener => {
      try {
        (listener as any)(...args);
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }
    });
  }

  private ensureConnected(): void {
    if (!this.isConnected || !this.db) {
      throw new Error('Database is not connected. Call open() first.');
    }
  }

  private ensureStoreExists(storeName: string): void {
    if (!this.db!.objectStoreNames.contains(storeName)) {
      throw new Error(`Store '${storeName}' does not exist.`);
    }
  }

  private handleUpgrade(db: IDBDatabase, _event: IDBVersionChangeEvent): void {
    // Create stores from configuration
    this.storeConfigs.forEach((config, storeName) => {
      if (!db.objectStoreNames.contains(storeName)) {
        const objectStore = db.createObjectStore(storeName, {
          keyPath: config.keyPath ?? 'id',
          autoIncrement: config.autoIncrement ?? true
        });

        // Create indexes
        config.indexes?.forEach(indexConfig => {
          objectStore.createIndex(
            indexConfig.name,
            indexConfig.keyPath,
            {
              unique: indexConfig.unique ?? false,
              multiEntry: indexConfig.multiEntry ?? false
            }
          );
        });
      }
    });
  }
}

// Backward compatibility export
export { BasedDB as BaseD, BasedDBConfig as BaseDConfig, BasedDBEvents as BaseDEvents };

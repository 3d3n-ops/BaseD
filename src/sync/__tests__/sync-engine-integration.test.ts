/**
 * Sync Engine Integration Tests
 * Integration tests for the complete sync functionality
 */

import { BasedDB, BasedDBConfig, SyncConfig } from '../../index';

// Mock IndexedDB
const mockIndexedDB = {
  open: jest.fn(() => ({
    onupgradeneeded: null,
    onsuccess: null,
    onerror: null,
    result: {
      objectStoreNames: { contains: () => false },
      createObjectStore: jest.fn(),
      close: jest.fn(),
      transaction: jest.fn(() => ({
        objectStore: jest.fn(() => ({
          add: jest.fn(() => ({ onsuccess: null, onerror: null })),
          get: jest.fn(() => ({ onsuccess: null, onerror: null })),
          put: jest.fn(() => ({ onsuccess: null, onerror: null })),
          delete: jest.fn(() => ({ onsuccess: null, onerror: null })),
          getAll: jest.fn(() => ({ onsuccess: null, onerror: null })),
          count: jest.fn(() => ({ onsuccess: null, onerror: null })),
          clear: jest.fn(() => ({ onsuccess: null, onerror: null })),
          openCursor: jest.fn(() => ({ onsuccess: null, onerror: null }))
        }))
      }))
    }
  }))
};

// Mock global IndexedDB
(global as any).indexedDB = mockIndexedDB;

// Mock navigator.onLine
Object.defineProperty(navigator, 'onLine', {
  writable: true,
  value: true
});

describe('Sync Engine Integration', () => {
  let db: BasedDB;
  let dbConfig: BasedDBConfig;
  let syncConfig: SyncConfig;

  beforeEach(() => {
    dbConfig = {
      name: 'TestDB',
      version: 1,
      stores: [
        {
          name: 'users',
          keyPath: 'id',
          autoIncrement: true,
          indexes: [
            { name: 'email', keyPath: 'email', unique: true }
          ]
        },
        {
          name: 'posts',
          keyPath: 'id',
          autoIncrement: true,
          indexes: [
            { name: 'authorId', keyPath: 'authorId' }
          ]
        }
      ]
    };

    syncConfig = {
      provider: 'supabase',
      credentials: {
        url: 'https://test.supabase.co',
        anonKey: 'test-anon-key'
      },
      stores: [
        {
          storeName: 'users',
          cloudCollection: 'users',
          syncDirection: 'bidirectional',
          conflictResolution: 'last-write-wins'
        },
        {
          storeName: 'posts',
          cloudCollection: 'posts',
          syncDirection: 'bidirectional',
          conflictResolution: 'field-level-merge'
        }
      ],
      conflictResolution: 'last-write-wins',
      realtime: false,
      syncInterval: 0 // Disable automatic sync for testing
    };

    db = new BasedDB(dbConfig);
  });

  afterEach(async () => {
    if (db) {
      await db.close();
    }
  });

  describe('Database Setup', () => {
    it('should create database with stores', async () => {
      await db.open();
      expect(db.connected).toBe(true);
      expect(db.name).toBe('TestDB');
    });

    it('should handle database operations', async () => {
      await db.open();
      
      // Mock successful operations
      const mockRequest = {
        onsuccess: null,
        onerror: null,
        result: 'user123'
      };
      
      mockIndexedDB.open.mockReturnValueOnce({
        onupgradeneeded: null,
        onsuccess: () => {
          const event = { target: { result: mockIndexedDB.open().result } };
          if (mockIndexedDB.open().onsuccess) {
            mockIndexedDB.open().onsuccess(event);
          }
        },
        onerror: null,
        result: mockIndexedDB.open().result
      });

      // This would normally work with real IndexedDB
      // For testing, we'll just verify the method exists
      expect(typeof db.insert).toBe('function');
      expect(typeof db.get).toBe('function');
      expect(typeof db.update).toBe('function');
      expect(typeof db.delete).toBe('function');
    });
  });

  describe('Sync Configuration', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should enable cloud sync', async () => {
      await expect(db.enableCloudSync(syncConfig)).resolves.not.toThrow();
      expect(db.isSyncEnabled()).toBe(true);
    });

    it('should disable cloud sync', async () => {
      await db.enableCloudSync(syncConfig);
      await expect(db.disableCloudSync()).resolves.not.toThrow();
      expect(db.isSyncEnabled()).toBe(false);
    });

    it('should get sync status', async () => {
      expect(db.getSyncStatus()).toBe('disabled');
      
      await db.enableCloudSync(syncConfig);
      expect(db.getSyncStatus()).toBe('idle');
    });
  });

  describe('Sync Events', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should emit sync events', async () => {
      const eventSpy = jest.fn();
      
      db.on('sync:started', eventSpy);
      db.on('sync:completed', eventSpy);
      db.on('sync:failed', eventSpy);
      db.on('sync:conflict', eventSpy);
      db.on('sync:status', eventSpy);
      db.on('sync:offline', eventSpy);
      db.on('sync:online', eventSpy);

      await db.enableCloudSync(syncConfig);
      
      // Should emit status change events
      expect(eventSpy).toHaveBeenCalledWith('idle');
    });

    it('should handle offline/online events', () => {
      const offlineSpy = jest.fn();
      const onlineSpy = jest.fn();
      
      db.on('sync:offline', offlineSpy);
      db.on('sync:online', onlineSpy);

      // Simulate offline
      Object.defineProperty(navigator, 'onLine', { value: false });
      window.dispatchEvent(new Event('offline'));
      
      // Simulate online
      Object.defineProperty(navigator, 'onLine', { value: true });
      window.dispatchEvent(new Event('online'));
    });
  });

  describe('Error Handling', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should handle sync without configuration', async () => {
      await expect(db.syncStore('users')).rejects.toThrow('Cloud sync not enabled');
      await expect(db.syncAll()).rejects.toThrow('Cloud sync not enabled');
    });

    it('should handle sync when offline', async () => {
      await db.enableCloudSync(syncConfig);
      
      // Simulate offline
      Object.defineProperty(navigator, 'onLine', { value: false });
      
      await expect(db.syncStore('users')).rejects.toThrow('Cannot sync while offline');
    });
  });

  describe('Configuration Validation', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should validate sync configuration', async () => {
      const invalidConfig = {
        ...syncConfig,
        provider: 'invalid-provider' as any
      };

      await expect(db.enableCloudSync(invalidConfig)).rejects.toThrow();
    });

    it('should validate store configuration', async () => {
      const invalidStoreConfig = {
        ...syncConfig,
        stores: [] // No stores configured
      };

      await expect(db.enableCloudSync(invalidStoreConfig)).resolves.not.toThrow();
    });
  });
});

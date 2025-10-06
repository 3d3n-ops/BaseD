/**
 * Sync Engine Tests
 * Basic tests for the sync engine functionality
 */

import { SyncEngine } from './sync-engine';
import { SyncConfig } from './types';

// Mock IndexedDB for testing
const mockIndexedDB = {
  open: jest.fn(() => ({
    onupgradeneeded: null,
    onsuccess: null,
    onerror: null,
    result: {
      objectStoreNames: { contains: () => false },
      createObjectStore: jest.fn(),
      close: jest.fn()
    }
  }))
};

// Mock global IndexedDB
(global as any).indexedDB = mockIndexedDB;

describe('SyncEngine', () => {
  let syncEngine: SyncEngine;

  beforeEach(() => {
    syncEngine = new SyncEngine('test-db');
  });

  afterEach(async () => {
    await syncEngine.close();
  });

  describe('Initialization', () => {
    it('should initialize without errors', async () => {
      await expect(syncEngine.initialize()).resolves.not.toThrow();
    });

    it('should start with idle status', () => {
      expect(syncEngine.getStatus()).toBe('idle');
    });

    it('should not be sync enabled initially', () => {
      expect(syncEngine.isSyncEnabled()).toBe(false);
    });
  });

  describe('Sync Configuration', () => {
    const mockConfig: SyncConfig = {
      provider: 'supabase',
      credentials: {
        url: 'https://test.supabase.co',
        anonKey: 'test-key'
      },
      stores: [
        {
          storeName: 'users',
          cloudCollection: 'users',
          syncDirection: 'bidirectional',
          conflictResolution: 'last-write-wins'
        }
      ],
      conflictResolution: 'last-write-wins',
      realtime: false
    };

    it('should enable sync with valid config', async () => {
      await syncEngine.initialize();
      await expect(syncEngine.enableSync(mockConfig)).resolves.not.toThrow();
      expect(syncEngine.isSyncEnabled()).toBe(true);
    });

    it('should disable sync', async () => {
      await syncEngine.initialize();
      await syncEngine.enableSync(mockConfig);
      await expect(syncEngine.disableSync()).resolves.not.toThrow();
      expect(syncEngine.isSyncEnabled()).toBe(false);
    });
  });

  describe('Event System', () => {
    it('should emit sync events', async () => {
      const mockListener = jest.fn();
      syncEngine.on('sync:status', mockListener);

      await syncEngine.initialize();
      expect(mockListener).toHaveBeenCalledWith('idle');
    });

    it('should remove event listeners', () => {
      const mockListener = jest.fn();
      syncEngine.on('sync:status', mockListener);
      syncEngine.off('sync:status', mockListener);
      
      // Should not throw when removing non-existent listener
      expect(() => syncEngine.off('sync:status', mockListener)).not.toThrow();
    });
  });

  describe('Error Handling', () => {
    it('should handle sync without config', async () => {
      await syncEngine.initialize();
      await expect(syncEngine.syncStore('users')).rejects.toThrow('Sync not enabled');
    });

    it('should handle sync when offline', async () => {
      // Mock offline state
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false
      });

      await syncEngine.initialize();
      const config: SyncConfig = {
        provider: 'supabase',
        credentials: { url: 'test', anonKey: 'test' },
        stores: [],
        conflictResolution: 'last-write-wins'
      };
      
      await syncEngine.enableSync(config);
      await expect(syncEngine.syncStore('users')).rejects.toThrow('Cannot sync while offline');
    });
  });
});

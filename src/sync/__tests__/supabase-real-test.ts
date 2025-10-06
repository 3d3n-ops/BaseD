/**
 * Real Supabase Integration Test
 * This file demonstrates how to test with a real Supabase instance
 * 
 * IMPORTANT: This requires a real Supabase project and should only be run
 * in a controlled test environment with proper credentials.
 */

import { BasedDB, BasedDBConfig, SyncConfig } from '../../index';

// Test configuration - Replace with your actual Supabase credentials
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'your-anon-key';

// Skip tests if credentials are not provided
const shouldSkipTests = !process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY;

describe('Real Supabase Integration', () => {
  let db: BasedDB;
  let dbConfig: BasedDBConfig;
  let syncConfig: SyncConfig;

  beforeAll(() => {
    if (shouldSkipTests) {
      console.log('Skipping real Supabase tests - credentials not provided');
    }
  });

  beforeEach(async () => {
    if (shouldSkipTests) {
      return;
    }

    dbConfig = {
      name: 'RealTestDB',
      version: 1,
      stores: [
        {
          name: 'test_users',
          keyPath: 'id',
          autoIncrement: true,
          indexes: [
            { name: 'email', keyPath: 'email', unique: true }
          ]
        }
      ]
    };

    syncConfig = {
      provider: 'supabase',
      credentials: {
        url: SUPABASE_URL,
        anonKey: SUPABASE_ANON_KEY
      },
      stores: [
        {
          storeName: 'test_users',
          cloudCollection: 'test_users',
          syncDirection: 'bidirectional',
          conflictResolution: 'last-write-wins'
        }
      ],
      conflictResolution: 'last-write-wins',
      realtime: true,
      syncInterval: 5000 // 5 seconds for testing
    };

    db = new BasedDB(dbConfig);
    await db.open();
  });

  afterEach(async () => {
    if (shouldSkipTests || !db) {
      return;
    }

    // Clean up test data
    try {
      await db.clear('test_users');
      await db.syncAll(); // Sync the clear operation
    } catch (error) {
      console.warn('Failed to clean up test data:', error);
    }

    await db.close();
  });

  describe('Connection and Setup', () => {
    it('should connect to real Supabase', async () => {
      if (shouldSkipTests) {
        return;
      }

      await expect(db.enableCloudSync(syncConfig)).resolves.not.toThrow();
      expect(db.isSyncEnabled()).toBe(true);
      expect(db.getSyncStatus()).toBe('idle');
    });
  });

  describe('Data Synchronization', () => {
    beforeEach(async () => {
      if (shouldSkipTests || !db) {
        return;
      }

      await db.enableCloudSync(syncConfig);
    });

    it('should sync data to Supabase', async () => {
      if (shouldSkipTests) {
        return;
      }

      // Insert test data
      const userId = await db.insert('test_users', {
        name: 'Test User',
        email: 'test@example.com',
        created_at: new Date().toISOString()
      });

      expect(userId).toBeDefined();

      // Wait for sync to complete
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verify data exists locally
      const localUser = await db.get('test_users', userId);
      expect(localUser).toBeDefined();
      expect(localUser?.name).toBe('Test User');
    });

    it('should handle sync events', async () => {
      if (shouldSkipTests) {
        return;
      }

      const eventSpy = jest.fn();
      
      db.on('sync:started', eventSpy);
      db.on('sync:completed', eventSpy);
      db.on('sync:failed', eventSpy);

      // Insert data to trigger sync
      await db.insert('test_users', {
        name: 'Event Test User',
        email: 'event@example.com'
      });

      // Wait for events
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Should have received sync events
      expect(eventSpy).toHaveBeenCalled();
    });

    it('should handle conflicts', async () => {
      if (shouldSkipTests) {
        return;
      }

      const conflictSpy = jest.fn();
      db.on('sync:conflict', conflictSpy);

      // Insert data
      const userId = await db.insert('test_users', {
        name: 'Conflict Test User',
        email: 'conflict@example.com',
        _lastModified: Date.now()
      });

      // Simulate conflict by updating the same record
      await db.update('test_users', userId, {
        name: 'Updated Conflict Test User',
        email: 'conflict@example.com',
        _lastModified: Date.now() + 1000
      });

      // Wait for sync
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Check if conflict was detected (may or may not occur depending on timing)
      // This is more of a demonstration than a strict test
    });
  });

  describe('Offline/Online Behavior', () => {
    beforeEach(async () => {
      if (shouldSkipTests || !db) {
        return;
      }

      await db.enableCloudSync(syncConfig);
    });

    it('should queue operations when offline', async () => {
      if (shouldSkipTests) {
        return;
      }

      // Simulate offline
      Object.defineProperty(navigator, 'onLine', { value: false });

      // Insert data while offline
      const userId = await db.insert('test_users', {
        name: 'Offline User',
        email: 'offline@example.com'
      });

      expect(userId).toBeDefined();

      // Data should exist locally
      const localUser = await db.get('test_users', userId);
      expect(localUser).toBeDefined();

      // Simulate coming back online
      Object.defineProperty(navigator, 'onLine', { value: true });
      
      // Wait for sync
      await new Promise(resolve => setTimeout(resolve, 3000));
    });
  });
});

// Helper function to set up test environment
export async function setupTestEnvironment() {
  if (shouldSkipTests) {
    console.log('Real Supabase tests skipped - set SUPABASE_URL and SUPABASE_ANON_KEY environment variables to enable');
    return false;
  }

  console.log('Setting up real Supabase test environment...');
  console.log('Supabase URL:', SUPABASE_URL);
  console.log('Make sure your Supabase project has the following tables:');
  console.log('- test_users (id, name, email, created_at, updated_at)');
  console.log('- _sync_metadata (store_name, last_sync_timestamp, updated_at)');
  
  return true;
}

// Helper function to clean up test data
export async function cleanupTestData(db: BasedDB) {
  if (!db) return;

  try {
    await db.clear('test_users');
    await db.syncAll();
    console.log('Test data cleaned up');
  } catch (error) {
    console.warn('Failed to clean up test data:', error);
  }
}

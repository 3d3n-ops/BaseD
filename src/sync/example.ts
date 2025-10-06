/**
 * BasedDB Cloud Sync Example
 * Demonstrates how to use the cloud synchronization features
 */

import { BasedDB, BasedDBConfig, SyncConfig } from '../index';

// Example usage of BasedDB with cloud sync
async function example() {
  // 1. Create a BasedDB instance
  const config: BasedDBConfig = {
    name: 'MyAppDB',
    version: 1,
    stores: [
      {
        name: 'users',
        keyPath: 'id',
        autoIncrement: true,
        indexes: [
          { name: 'email', keyPath: 'email', unique: true },
          { name: 'name', keyPath: 'name' }
        ]
      },
      {
        name: 'posts',
        keyPath: 'id',
        autoIncrement: true,
        indexes: [
          { name: 'authorId', keyPath: 'authorId' },
          { name: 'createdAt', keyPath: 'createdAt' }
        ]
      }
    ]
  };

  const db = new BasedDB(config);
  await db.open();

  // 2. Set up cloud sync with Supabase
  const syncConfig: SyncConfig = {
    provider: 'supabase',
    credentials: {
      url: 'https://your-project.supabase.co',
      anonKey: 'your-anon-key'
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
    syncInterval: 30000, // Sync every 30 seconds
    realtime: true // Enable real-time sync
  };

  // 3. Enable cloud sync
  await db.enableCloudSync(syncConfig);

  // 4. Listen to sync events
  db.on('sync:started', (storeName) => {
    console.log(`Sync started for store: ${storeName}`);
  });

  db.on('sync:completed', (storeName, result) => {
    console.log(`Sync completed for store: ${storeName}`, result);
  });

  db.on('sync:failed', (storeName, error) => {
    console.error(`Sync failed for store: ${storeName}`, error);
  });

  db.on('sync:conflict', (conflict) => {
    console.log('Conflict detected:', conflict);
    // Handle conflict resolution
  });

  db.on('sync:offline', () => {
    console.log('App is offline - changes will be queued');
  });

  db.on('sync:online', () => {
    console.log('App is online - syncing queued changes');
  });

  // 5. Use the database normally - sync happens automatically
  const userId = await db.insert('users', {
    name: 'John Doe',
    email: 'john@example.com'
  });

  const postId = await db.insert('posts', {
    title: 'My First Post',
    content: 'This is my first post!',
    authorId: userId,
    createdAt: new Date()
  });

  // 6. Manual sync operations
  await db.syncStore('users'); // Sync specific store
  await db.syncAll(); // Sync all stores

  // 7. Check sync status
  console.log('Sync enabled:', db.isSyncEnabled());
  console.log('Sync status:', db.getSyncStatus());

  // 8. Clean up
  await db.close();
}

// Example with custom conflict resolution
async function exampleWithCustomConflictResolution() {
  const db = new BasedDB({
    name: 'CustomConflictDB',
    version: 1,
    stores: [
      {
        name: 'documents',
        keyPath: 'id',
        autoIncrement: true
      }
    ]
  });

  await db.open();

  // Enable sync with custom conflict resolution
  await db.enableCloudSync({
    provider: 'supabase',
    credentials: {
      url: 'https://your-project.supabase.co',
      anonKey: 'your-anon-key'
    },
    stores: [
      {
        storeName: 'documents',
        cloudCollection: 'documents',
        syncDirection: 'bidirectional',
        conflictResolution: 'custom' // Use custom resolver
      }
    ],
    conflictResolution: 'custom'
  });

  // Handle conflicts manually
  db.on('sync:conflict', (conflict) => {
    console.log('Manual conflict resolution needed:', conflict);
    
    // Example: Always prefer local data for documents
    const resolvedData = {
      ...conflict.localData,
      _lastModified: Date.now(),
      _syncVersion: (conflict.localData._syncVersion || 0) + 1,
      _conflictResolved: true
    };
    
    // Apply resolved data
    // This would be handled by the sync engine
    console.log('Resolved data:', resolvedData);
  });

  await db.close();
}

// Example with selective sync
async function exampleWithSelectiveSync() {
  const db = new BasedDB({
    name: 'SelectiveSyncDB',
    version: 1,
    stores: [
      {
        name: 'publicData',
        keyPath: 'id',
        autoIncrement: true
      },
      {
        name: 'privateData',
        keyPath: 'id',
        autoIncrement: true
      }
    ]
  });

  await db.open();

  // Only sync public data, keep private data local
  await db.enableCloudSync({
    provider: 'supabase',
    credentials: {
      url: 'https://your-project.supabase.co',
      anonKey: 'your-anon-key'
    },
    stores: [
      {
        storeName: 'publicData',
        cloudCollection: 'public_data',
        syncDirection: 'bidirectional'
      }
      // privateData is not included, so it stays local-only
    ],
    conflictResolution: 'last-write-wins'
  });

  // Public data will sync
  await db.insert('publicData', { message: 'This will sync to cloud' });
  
  // Private data stays local
  await db.insert('privateData', { secret: 'This stays local only' });

  await db.close();
}

export { example, exampleWithCustomConflictResolution, exampleWithSelectiveSync };

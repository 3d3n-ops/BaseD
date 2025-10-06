/**
 * Sync Test Example
 * Demonstrates how to test BasedDB cloud sync functionality
 */

import { BasedDB, BasedDBConfig, SyncConfig } from '../src/index';

// Example configuration
const dbConfig: BasedDBConfig = {
  name: 'SyncTestDB',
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
        { name: 'authorId', keyPath: 'authorId' },
        { name: 'createdAt', keyPath: 'createdAt' }
      ]
    }
  ]
};

const syncConfig: SyncConfig = {
  provider: 'supabase',
  credentials: {
    url: process.env.SUPABASE_URL || 'https://your-project.supabase.co',
    anonKey: process.env.SUPABASE_ANON_KEY || 'your-anon-key'
  },
  stores: [
    {
      storeName: 'users',
      cloudCollection: 'test_users',
      syncDirection: 'bidirectional',
      conflictResolution: 'last-write-wins'
    },
    {
      storeName: 'posts',
      cloudCollection: 'test_posts',
      syncDirection: 'bidirectional',
      conflictResolution: 'field-level-merge'
    }
  ],
  conflictResolution: 'last-write-wins',
  realtime: true,
  syncInterval: 5000 // 5 seconds
};

async function testBasicSync() {
  console.log('🧪 Testing Basic Sync...');
  
  const db = new BasedDB(dbConfig);
  await db.open();
  
  try {
    // Enable sync
    await db.enableCloudSync(syncConfig);
    console.log('✅ Sync enabled successfully');
    
    // Test data insertion
    const userId = await db.insert('users', {
      name: 'Test User',
      email: 'test@example.com',
      createdAt: new Date().toISOString()
    });
    console.log('✅ User inserted:', userId);
    
    // Test post insertion
    const postId = await db.insert('posts', {
      title: 'Test Post',
      content: 'This is a test post',
      authorId: userId,
      createdAt: new Date().toISOString()
    });
    console.log('✅ Post inserted:', postId);
    
    // Wait for sync
    console.log('⏳ Waiting for sync...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Check sync status
    console.log('📊 Sync status:', db.getSyncStatus());
    
    // Manual sync
    console.log('🔄 Performing manual sync...');
    await db.syncAll();
    
    console.log('✅ Basic sync test completed');
    
  } catch (error) {
    console.error('❌ Basic sync test failed:', error);
  } finally {
    await db.close();
  }
}

async function testConflictResolution() {
  console.log('🧪 Testing Conflict Resolution...');
  
  const db = new BasedDB(dbConfig);
  await db.open();
  
  try {
    await db.enableCloudSync(syncConfig);
    
    // Insert user
    const userId = await db.insert('users', {
      name: 'Conflict User',
      email: 'conflict@example.com',
      _lastModified: Date.now()
    });
    
    // Update user to simulate conflict
    await db.update('users', userId, {
      name: 'Updated Conflict User',
      email: 'conflict@example.com',
      _lastModified: Date.now() + 1000
    });
    
    // Wait for sync
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('✅ Conflict resolution test completed');
    
  } catch (error) {
    console.error('❌ Conflict resolution test failed:', error);
  } finally {
    await db.close();
  }
}

async function testOfflineBehavior() {
  console.log('🧪 Testing Offline Behavior...');
  
  const db = new BasedDB(dbConfig);
  await db.open();
  
  try {
    await db.enableCloudSync(syncConfig);
    
    // Simulate offline
    Object.defineProperty(navigator, 'onLine', { value: false });
    console.log('📱 Simulating offline...');
    
    // Insert data while offline
    const userId = await db.insert('users', {
      name: 'Offline User',
      email: 'offline@example.com'
    });
    console.log('✅ User inserted while offline:', userId);
    
    // Simulate coming back online
    Object.defineProperty(navigator, 'onLine', { value: true });
    console.log('📱 Simulating online...');
    
    // Wait for sync
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('✅ Offline behavior test completed');
    
  } catch (error) {
    console.error('❌ Offline behavior test failed:', error);
  } finally {
    await db.close();
  }
}

async function testSyncEvents() {
  console.log('🧪 Testing Sync Events...');
  
  const db = new BasedDB(dbConfig);
  await db.open();
  
  try {
    // Set up event listeners
    db.on('sync:started', (storeName) => {
      console.log(`🔄 Sync started for ${storeName}`);
    });
    
    db.on('sync:completed', (storeName, result) => {
      console.log(`✅ Sync completed for ${storeName}:`, result);
    });
    
    db.on('sync:failed', (storeName, error) => {
      console.error(`❌ Sync failed for ${storeName}:`, error);
    });
    
    db.on('sync:conflict', (conflict) => {
      console.log('⚠️ Conflict detected:', conflict);
    });
    
    db.on('sync:offline', () => {
      console.log('📱 App is offline');
    });
    
    db.on('sync:online', () => {
      console.log('📱 App is online');
    });
    
    await db.enableCloudSync(syncConfig);
    
    // Insert data to trigger events
    await db.insert('users', {
      name: 'Event Test User',
      email: 'event@example.com'
    });
    
    // Wait for events
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('✅ Sync events test completed');
    
  } catch (error) {
    console.error('❌ Sync events test failed:', error);
  } finally {
    await db.close();
  }
}

async function runAllTests() {
  console.log('🚀 Starting BasedDB Sync Tests...\n');
  
  // Check if Supabase credentials are provided
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    console.log('⚠️ Supabase credentials not provided. Set SUPABASE_URL and SUPABASE_ANON_KEY environment variables.');
    console.log('Running mock tests instead...\n');
    
    // Run basic functionality tests without real sync
    const db = new BasedDB(dbConfig);
    await db.open();
    console.log('✅ Database created and opened');
    await db.close();
    console.log('✅ Database closed');
    return;
  }
  
  try {
    await testBasicSync();
    console.log('');
    
    await testConflictResolution();
    console.log('');
    
    await testOfflineBehavior();
    console.log('');
    
    await testSyncEvents();
    console.log('');
    
    console.log('🎉 All tests completed!');
    
  } catch (error) {
    console.error('💥 Test suite failed:', error);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

export {
  testBasicSync,
  testConflictResolution,
  testOfflineBehavior,
  testSyncEvents,
  runAllTests
};

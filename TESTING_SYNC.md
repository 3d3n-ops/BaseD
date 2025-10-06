# Testing BasedDB Cloud Sync

This guide explains how to test the cloud synchronization features of BasedDB with Supabase.

## Test Types

### 1. Unit Tests
- **Location**: `src/sync/__tests__/`
- **Purpose**: Test individual components in isolation
- **Mocking**: Uses mocked Supabase client
- **Run**: `npm test`

### 2. Integration Tests
- **Location**: `src/sync/__tests__/sync-engine-integration.test.ts`
- **Purpose**: Test complete sync workflow
- **Mocking**: Uses mocked IndexedDB and Supabase
- **Run**: `npm test`

### 3. Real Supabase Tests
- **Location**: `src/sync/__tests__/supabase-real-test.ts`
- **Purpose**: Test with actual Supabase instance
- **Requirements**: Real Supabase project and credentials
- **Run**: `npm run test:real-supabase`

## Setting Up Real Supabase Testing

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

### 2. Set Up Database Schema

Run these SQL commands in your Supabase SQL editor:

```sql
-- Create test users table
CREATE TABLE test_users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync metadata table
CREATE TABLE _sync_metadata (
  store_name TEXT PRIMARY KEY,
  last_sync_timestamp BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional but recommended)
ALTER TABLE test_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE _sync_metadata ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust as needed for your use case)
CREATE POLICY "Allow all operations on test_users" ON test_users
  FOR ALL USING (true);

CREATE POLICY "Allow all operations on _sync_metadata" ON _sync_metadata
  FOR ALL USING (true);
```

### 3. Set Environment Variables

Create a `.env.test` file:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Tests

```bash
# Run all tests (unit + integration)
npm test

# Run only sync tests
npm test -- --testPathPattern=sync

# Run real Supabase tests (requires credentials)
npm run test:real-supabase
```

## Test Scenarios

### Basic Sync Test

```typescript
import { BasedDB, SyncConfig } from 'based-db';

const db = new BasedDB({
  name: 'TestDB',
  version: 1,
  stores: [
    {
      name: 'users',
      keyPath: 'id',
      autoIncrement: true
    }
  ]
});

await db.open();

// Enable sync
await db.enableCloudSync({
  provider: 'supabase',
  credentials: {
    url: 'https://your-project.supabase.co',
    anonKey: 'your-anon-key'
  },
  stores: [
    {
      storeName: 'users',
      cloudCollection: 'test_users',
      syncDirection: 'bidirectional'
    }
  ],
  conflictResolution: 'last-write-wins'
});

// Test data operations
const userId = await db.insert('users', {
  name: 'Test User',
  email: 'test@example.com'
});

// Verify sync
await db.syncStore('users');
```

### Conflict Resolution Test

```typescript
// Test last-write-wins
const conflictConfig = {
  ...syncConfig,
  conflictResolution: 'last-write-wins'
};

// Test field-level-merge
const mergeConfig = {
  ...syncConfig,
  conflictResolution: 'field-level-merge'
};
```

### Offline/Online Test

```typescript
// Simulate offline
Object.defineProperty(navigator, 'onLine', { value: false });

// Operations should work offline
const userId = await db.insert('users', { name: 'Offline User' });

// Simulate online
Object.defineProperty(navigator, 'onLine', { value: true });

// Should sync automatically
await db.syncAll();
```

## Debugging Sync Issues

### 1. Enable Debug Logging

```typescript
// Listen to all sync events
db.on('sync:started', (storeName) => {
  console.log(`Sync started for ${storeName}`);
});

db.on('sync:completed', (storeName, result) => {
  console.log(`Sync completed for ${storeName}:`, result);
});

db.on('sync:failed', (storeName, error) => {
  console.error(`Sync failed for ${storeName}:`, error);
});

db.on('sync:conflict', (conflict) => {
  console.log('Conflict detected:', conflict);
});
```

### 2. Check Sync Status

```typescript
console.log('Sync enabled:', db.isSyncEnabled());
console.log('Sync status:', db.getSyncStatus());
```

### 3. Manual Sync

```typescript
// Sync specific store
await db.syncStore('users');

// Sync all stores
await db.syncAll();
```

## Common Issues and Solutions

### 1. Connection Issues

**Problem**: `Failed to connect to Supabase`
**Solutions**:
- Check your Supabase URL and anon key
- Verify your Supabase project is active
- Check network connectivity
- Verify RLS policies allow access

### 2. Sync Failures

**Problem**: `Sync failed for store`
**Solutions**:
- Check store configuration
- Verify cloud collection exists
- Check data format compatibility
- Review error logs

### 3. Conflict Resolution

**Problem**: Conflicts not resolving properly
**Solutions**:
- Check conflict resolution strategy
- Verify timestamp fields exist
- Review custom resolver logic
- Check data format consistency

### 4. Offline Issues

**Problem**: Operations not queuing when offline
**Solutions**:
- Check navigator.onLine detection
- Verify offline queue implementation
- Review sync state management
- Check event listeners

## Performance Testing

### 1. Large Dataset Sync

```typescript
// Test with large dataset
const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
  name: `User ${i}`,
  email: `user${i}@example.com`
}));

// Insert all data
for (const user of largeDataset) {
  await db.insert('users', user);
}

// Measure sync time
const startTime = Date.now();
await db.syncAll();
const endTime = Date.now();
console.log(`Sync took ${endTime - startTime}ms`);
```

### 2. Concurrent Operations

```typescript
// Test concurrent operations
const promises = Array.from({ length: 100 }, (_, i) => 
  db.insert('users', { name: `Concurrent User ${i}` })
);

await Promise.all(promises);
await db.syncAll();
```

## Continuous Integration

### GitHub Actions Example

```yaml
name: Test Sync
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm test
      
      # Run real Supabase tests (requires secrets)
      - run: npm run test:real-supabase
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
```

## Best Practices

1. **Always test offline scenarios** - Ensure your app works without internet
2. **Test conflict resolution** - Verify your conflict strategy works as expected
3. **Monitor sync events** - Use event listeners to track sync status
4. **Handle errors gracefully** - Implement proper error handling
5. **Test with real data** - Use realistic data in your tests
6. **Performance testing** - Test with large datasets
7. **Clean up test data** - Always clean up after tests

## Troubleshooting Checklist

- [ ] Supabase credentials are correct
- [ ] Database schema matches configuration
- [ ] RLS policies allow access
- [ ] Network connectivity is working
- [ ] Sync configuration is valid
- [ ] Event listeners are properly set up
- [ ] Conflict resolution strategy is appropriate
- [ ] Test data is properly formatted
- [ ] Offline/online detection is working
- [ ] Error handling is implemented

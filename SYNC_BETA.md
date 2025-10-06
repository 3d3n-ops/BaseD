# BasedDB Cloud Sync (Beta)

⚠️ **This is a beta feature** - Cloud synchronization is currently in development and testing phase. Use with caution in production environments.

## Overview

BasedDB Cloud Sync enables seamless synchronization between your local IndexedDB and cloud providers like Supabase, Firebase, and Convex. This allows you to build offline-first applications that automatically sync with the cloud when online.

## Installation

The sync functionality is included in the main package but requires additional dependencies:

```bash
npm install based-db @supabase/supabase-js
```

## Quick Start

```typescript
import { BasedDB } from 'based-db';
import { SyncEngine } from 'based-db/sync/sync-engine';
import { SyncConfig } from 'based-db/sync/types';

// Create your database
const db = new BasedDB({
  name: 'MyAppDB',
  version: 1,
  stores: [
    {
      name: 'users',
      keyPath: 'id',
      autoIncrement: true,
      indexes: [
        { name: 'email', keyPath: 'email', unique: true }
      ]
    }
  ]
});

await db.open();

// Enable cloud sync (Beta)
const syncEngine = new SyncEngine('MyAppDB');
await syncEngine.initialize();

await syncEngine.enableSync({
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
    }
  ],
  conflictResolution: 'last-write-wins',
  realtime: true
});

// Use your database normally - sync happens automatically!
const userId = await db.insert('users', {
  name: 'John Doe',
  email: 'john@example.com'
});
```

## Features (Beta)

- ☁️ **Cloud Sync**: Sync with Supabase, Firebase, Convex
- 🔄 **Offline-First**: Full functionality when offline
- ⚡ **Real-time Updates**: Live synchronization
- 🔀 **Conflict Resolution**: Intelligent conflict handling
- 📡 **Event System**: Comprehensive sync event monitoring
- 🛡️ **Error Handling**: Robust error recovery

## Supported Providers

### Supabase ✅
- Real-time subscriptions
- Row Level Security support
- PostgreSQL-based

### Firebase 🔄 (Coming Soon)
- Firestore integration
- Firebase Auth support
- Document-based storage

### Convex 🔄 (Coming Soon)
- Real-time queries
- Type-safe schemas
- Serverless functions

## Configuration

```typescript
interface SyncConfig {
  provider: 'supabase' | 'firebase' | 'convex';
  credentials: CloudCredentials;
  stores: StoreSyncConfig[];
  conflictResolution: ConflictStrategy;
  syncInterval?: number;
  realtime?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}
```

## Conflict Resolution

- **Last Write Wins**: Simple timestamp-based resolution
- **Field-Level Merge**: Merge non-conflicting fields
- **Manual Resolution**: User-defined conflict handling
- **Custom Resolvers**: Advanced conflict strategies

## Testing

See [TESTING_SYNC.md](./TESTING_SYNC.md) for comprehensive testing guide.

```bash
# Run sync tests
npm run test:sync

# Run real Supabase tests (requires credentials)
npm run test:real-supabase
```

## Known Issues (Beta)

- Real-time sync may have performance issues with large datasets
- Conflict resolution may not handle all edge cases
- Some cloud providers may have rate limiting issues
- Offline queue may consume significant memory with many operations

## Contributing

We welcome contributions to improve the sync functionality! Please see our contributing guidelines and test thoroughly before submitting PRs.

## Roadmap

- [ ] Firebase adapter implementation
- [ ] Convex adapter implementation
- [ ] Performance optimizations
- [ ] Enhanced conflict resolution
- [ ] Mobile-specific optimizations
- [ ] Production stability improvements

## Support

For issues related to the sync functionality, please:
1. Check the [testing guide](./TESTING_SYNC.md)
2. Review known issues above
3. Open an issue with detailed reproduction steps
4. Include your configuration and error logs

---

**Note**: This beta feature is subject to breaking changes. We recommend using it only for testing and development purposes until it reaches stable release.

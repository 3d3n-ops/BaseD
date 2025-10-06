# BasedDB

A modern, type-safe TypeScript wrapper for IndexedDB that provides a clean and intuitive API for client-side database operations.

## Features

- 🚀 **Type-Safe**: Full TypeScript support with generics
- 🔧 **Easy Setup**: Simple configuration-based initialization
- 📊 **Advanced Querying**: Support for indexes, ranges, and complex queries
- 🔄 **Transaction Support**: Batch operations with automatic rollback
- 📡 **Event System**: Listen to database lifecycle events
- 🛡️ **Error Handling**: Comprehensive error handling and validation
- 📈 **Migration Support**: Built-in database versioning and migration
- 🎯 **Modern API**: Promise-based, async/await friendly

## Installation

```bash
npm install based-db
```

## Backward Compatibility

For existing users, the old `BaseD` class and `BaseDConfig` interface are still available as exports for backward compatibility:

```typescript
import { BaseD, BaseDConfig } from 'based-db';
```

## Quick Start

```typescript
import { BasedDB, BasedDBConfig } from 'based-db';

// Configure your database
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
    }
  ]
};

// Create and use the database
const db = new BasedDB(config);

// Open the database
await db.open();

// Insert data
const userId = await db.insert('users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// Query data
const user = await db.get('users', userId);
const allUsers = await db.getAll('users');

// Close when done
await db.close();
```

## Roadmap

### Upcoming Features

- ☁️ **Cloud Synchronization**: Seamless sync with cloud providers (Supabase, Firebase, Convex) - [STILL IN DEVELOPMENT](./SYNC_BETA.md)
- 🔄 **Offline-First Architecture**: Full functionality when offline with automatic sync when online
- ⚡ **Real-time Updates**: Live synchronization with cloud databases
- 🔀 **Conflict Resolution**: Intelligent handling of data conflicts
- 📱 **Mobile Support**: Enhanced mobile browser compatibility
- 🔍 **Advanced Querying**: SQL-like query capabilities
- 📊 **Analytics Dashboard**: Built-in performance monitoring
- 🛠️ **Developer Tools**: Enhanced debugging and development utilities

## API Reference

### Constructor

```typescript
new BasedDB(config: BasedDBConfig)
```

#### BasedDBConfig

```typescript
interface BasedDBConfig {
  name: string;           // Database name
  version?: number;       // Database version (default: 1)
  stores?: StoreConfig[]; // Store configurations
}
```

#### StoreConfig

```typescript
interface StoreConfig {
  name: string;                    // Store name
  keyPath?: string | string[];     // Key path (default: 'id')
  autoIncrement?: boolean;         // Auto-increment keys (default: true)
  indexes?: IndexConfig[];         // Index configurations
}
```

### Core Methods

#### `open(): Promise<void>`
Opens the database connection.

#### `close(): Promise<void>`
Closes the database connection.

#### `insert<T>(storeName: string, value: T): Promise<IDBValidKey>`
Inserts a new record into the specified store.

#### `get<T>(storeName: string, key: IDBValidKey): Promise<T | undefined>`
Retrieves a record by key.

#### `update<T>(storeName: string, key: IDBValidKey, value: T): Promise<IDBValidKey>`
Updates an existing record.

#### `delete(storeName: string, key: IDBValidKey): Promise<void>`
Deletes a record by key.

#### `getAll<T>(storeName: string, options?: QueryOptions): Promise<T[]>`
Retrieves all records from a store.

#### `count(storeName: string, range?: IDBKeyRange): Promise<number>`
Counts records in a store.

#### `clear(storeName: string): Promise<void>`
Clears all records from a store.

### Advanced Querying

#### `query<T>(storeName: string, options?: QueryOptions): Promise<T[]>`
Performs advanced queries with filtering, sorting, and pagination.

```typescript
interface QueryOptions {
  index?: string;              // Index to use
  range?: IDBKeyRange;         // Key range filter
  direction?: IDBCursorDirection; // Sort direction
  limit?: number;              // Maximum results
  offset?: number;             // Skip results
}
```

#### Example Queries

```typescript
// Query by index
const users = await db.query('users', {
  index: 'email',
  range: IDBKeyRange.only('john@example.com')
});

// Query with range
const expensiveProducts = await db.query('products', {
  index: 'price',
  range: IDBKeyRange.lowerBound(100)
});

// Query with limit
const recentPosts = await db.query('posts', {
  index: 'createdAt',
  direction: 'prev',
  limit: 10
});
```

### Transactions

#### `transaction<T>(storeNames: string | string[], operations: (transaction: IDBTransaction) => T | Promise<T>): Promise<T>`
Executes multiple operations in a single transaction.

```typescript
await db.transaction(['users', 'posts'], (transaction) => {
  const userStore = transaction.objectStore('users');
  const postStore = transaction.objectStore('posts');
  
  userStore.add({ name: 'John Doe' });
  postStore.add({ title: 'My Post', authorId: 1 });
});
```

### Index Management

#### `createIndex(storeName: string, indexName: string, keyPath: string | string[], options?: IDBIndexParameters): Promise<void>`
Creates an index on a store.

```typescript
await db.createIndex('users', 'email', 'email', { unique: true });
```

### Event System

BasedDB provides an event system for monitoring database operations:

```typescript
// Listen to events
db.on('opened', () => console.log('Database opened'));
db.on('closed', () => console.log('Database closed'));
db.on('error', (error) => console.error('Database error:', error));
db.on('upgradeneeded', (event) => console.log('Database upgrade needed'));

// Remove event listeners
db.off('opened', listener);
```

### Properties

- `connected: boolean` - Database connection status
- `name: string` - Database name
- `dbVersion: number` - Database version

## Error Handling

BaseD provides comprehensive error handling:

```typescript
try {
  await db.open();
  const user = await db.get('users', 1);
} catch (error) {
  if (error.message.includes('not connected')) {
    console.log('Database not connected');
  } else if (error.message.includes('does not exist')) {
    console.log('Store or record not found');
  } else {
    console.error('Unexpected error:', error);
  }
}
```

## Browser Support

BaseD requires a modern browser with IndexedDB support:
- Chrome 24+
- Firefox 16+
- Safari 10+
- Edge 12+

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

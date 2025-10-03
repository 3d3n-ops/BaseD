# BaseD Database Testing Guide

This guide explains how to test your BaseD IndexedDB wrapper library.

## Overview

BaseD is a TypeScript wrapper for IndexedDB that provides a clean, type-safe API for client-side database operations. Testing IndexedDB in a Node.js environment requires special setup since IndexedDB is a browser-only API.

## Test Setup

### Dependencies

The testing setup includes:

- **Jest**: Testing framework with TypeScript support
- **fake-indexeddb**: Complete IndexedDB implementation for Node.js
- **jest-environment-jsdom**: Browser-like environment for tests
- **ts-jest**: TypeScript preprocessor for Jest

### Configuration

- `jest.config.js`: Jest configuration with TypeScript support
- `src/test-setup.ts`: Global test setup and polyfills
- `src/test-utils.ts`: Test utilities and helper functions

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- src/simple.test.ts
```

### Test Categories

#### 1. Simple Tests (`src/simple.test.ts`)
- **Purpose**: Basic functionality verification
- **Scope**: Core CRUD operations, error handling, events
- **Status**: ✅ All passing (11/11 tests)

**Test Coverage:**
- Database connection (open/close)
- CRUD operations (insert, get, update, delete)
- Bulk operations (getAll, count, clear)
- Error handling (closed database, non-existent stores)
- Event system (opened, closed events)

#### 2. Unit Tests (`src/index.test.ts`)
- **Purpose**: Comprehensive method testing
- **Scope**: All public methods and edge cases
- **Status**: ⚠️ Some issues with complex scenarios

#### 3. Integration Tests (`tests/integration.test.ts`)
- **Purpose**: Real-world usage patterns
- **Scope**: Complex queries, relationships, performance
- **Status**: ⚠️ Some issues with data persistence

## Test Utilities

### Test Data
```typescript
// Sample test data
const testUsers = [
  { name: 'John Doe', email: 'john@example.com', age: 30 },
  { name: 'Jane Smith', email: 'jane@example.com', age: 25 }
];
```

### Database Configuration
```typescript
// Test database setup
const config: BaseDConfig = {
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
    }
  ]
};
```

### Helper Functions
- `createTestDatabase()`: Creates a configured test database
- `populateTestData()`: Fills database with sample data
- `wait()`: Utility for async testing

## Key Testing Patterns

### 1. Database Isolation
```typescript
beforeEach(() => {
  // Create unique database name for each test
  const config = {
    name: `TestDB_${Date.now()}_${Math.random()}`,
    // ... rest of config
  };
  db = new BaseD(config);
});
```

### 2. Proper Cleanup
```typescript
afterEach(async () => {
  if (db.connected) {
    await db.close();
  }
});
```

### 3. Error Testing
```typescript
it('should throw error when operating on closed database', async () => {
  await expect(db.get('users', 1)).rejects.toThrow('Database is not connected');
});
```

### 4. Event Testing
```typescript
it('should emit opened event', async () => {
  const openedSpy = jest.fn();
  db.on('opened', openedSpy);
  
  await db.open();
  expect(openedSpy).toHaveBeenCalled();
});
```

## Common Issues and Solutions

### 1. Database Persistence Between Tests
**Problem**: Tests interfere with each other due to shared database state.

**Solution**: Use unique database names for each test:
```typescript
const config = {
  name: `TestDB_${Date.now()}_${Math.random()}`,
  // ...
};
```

### 2. structuredClone Not Available
**Problem**: Node.js doesn't have `structuredClone` by default.

**Solution**: Polyfill in test setup:
```typescript
if (typeof structuredClone === 'undefined') {
  (global as any).structuredClone = (obj: any) => JSON.parse(JSON.stringify(obj));
}
```

### 3. IndexedDB Constraint Violations
**Problem**: Unique index violations when inserting duplicate data.

**Solution**: Use unique data for each test or clear data between tests.

## Best Practices

### 1. Test Structure
- Use descriptive test names
- Group related tests in `describe` blocks
- Test one concept per test case

### 2. Data Management
- Use unique identifiers for test data
- Clean up after each test
- Avoid shared state between tests

### 3. Error Testing
- Test both success and failure scenarios
- Verify error messages are meaningful
- Test edge cases and boundary conditions

### 4. Async Testing
- Always await async operations
- Use proper error handling in tests
- Test both resolved and rejected promises

## Coverage Goals

The test suite aims for:
- **Function Coverage**: All public methods tested
- **Branch Coverage**: Both success and error paths
- **Edge Case Coverage**: Boundary conditions and error states
- **Integration Coverage**: Real-world usage scenarios

## Debugging Tests

### 1. Verbose Output
```bash
npm test -- --verbose
```

### 2. Single Test File
```bash
npm test -- src/simple.test.ts
```

### 3. Watch Mode
```bash
npm run test:watch
```

### 4. Coverage Report
```bash
npm run test:coverage
```

## Future Improvements

1. **Fix Complex Tests**: Resolve issues with unit and integration tests
2. **Add Performance Tests**: Benchmark database operations
3. **Add Stress Tests**: Test with large datasets
4. **Add Migration Tests**: Test database version upgrades
5. **Add Browser Tests**: Test in actual browser environment

## Conclusion

The BaseD testing setup provides a solid foundation for testing IndexedDB operations in a Node.js environment. The simple tests demonstrate that core functionality works correctly, while the more complex tests can be refined to handle edge cases and real-world scenarios.

Start with the simple tests to verify basic functionality, then gradually add more complex test scenarios as needed.

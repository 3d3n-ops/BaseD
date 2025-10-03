# BaseD Testing Guide

This directory contains comprehensive tests for the BaseD IndexedDB wrapper library.

## Test Structure

- **Unit Tests** (`../src/index.test.ts`): Test individual methods and functionality
- **Integration Tests** (`integration.test.ts`): Test complex scenarios and real-world usage patterns
- **Test Utilities** (`../src/test-utils.ts`): Helper functions and test data
- **Test Setup** (`../src/test-setup.ts`): Jest configuration and global test setup

## Running Tests

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Specific Test Files
```bash
# Run only unit tests
npm test -- src/index.test.ts

# Run only integration tests
npm test -- tests/integration.test.ts
```

## Test Categories

### Unit Tests
- **Constructor and Configuration**: Database instance creation and configuration
- **Database Connection**: Opening, closing, and connection state management
- **Event System**: Event emission and listener management
- **CRUD Operations**: Create, Read, Update, Delete operations
- **Query Operations**: Advanced querying with indexes and ranges
- **Transaction Operations**: Single and multi-store transactions
- **Index Operations**: Index creation and management
- **Error Handling**: Error scenarios and edge cases

### Integration Tests
- **Complex Data Operations**: Multi-step operations and complex queries
- **Data Relationships**: User-post relationships and data filtering
- **Concurrent Operations**: Parallel operations and race conditions
- **Error Recovery**: Connection recovery and transaction rollbacks
- **Performance Tests**: Large datasets and performance benchmarks
- **Data Migration**: Database versioning and schema upgrades

## Test Utilities

The test utilities provide:

- **Test Data**: Sample users, posts, and products for testing
- **Database Configuration**: Pre-configured test database setups
- **Helper Functions**: Data population, waiting, and timeout utilities
- **Custom Matchers**: Jest matchers for IDBValidKey validation

## Mocking

Tests use `fake-indexeddb` to provide a complete IndexedDB implementation that works in Node.js environments. This allows for:

- Fast test execution
- Deterministic behavior
- No browser dependencies
- Full IndexedDB API coverage

## Coverage

The test suite aims for comprehensive coverage including:

- All public methods and properties
- Error conditions and edge cases
- Event handling and callbacks
- Transaction scenarios
- Performance characteristics

## Adding New Tests

When adding new functionality to BaseD:

1. Add unit tests for the new methods in `src/index.test.ts`
2. Add integration tests for complex scenarios in `tests/integration.test.ts`
3. Update test utilities if new test data or helpers are needed
4. Ensure all tests pass and coverage remains high

## Debugging Tests

To debug failing tests:

1. Use `npm run test:watch` to see tests run in real-time
2. Add `console.log` statements in tests (they're mocked to reduce noise)
3. Use Jest's `--verbose` flag for detailed output
4. Check the coverage report for uncovered code paths

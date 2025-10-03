/**
 * Test setup for BaseD IndexedDB wrapper
 * This file sets up the testing environment with fake-indexeddb
 */

import 'fake-indexeddb/auto';

// Polyfill for structuredClone in Node.js environment
if (typeof structuredClone === 'undefined') {
  (global as any).structuredClone = (obj: any) => JSON.parse(JSON.stringify(obj));
}

// Mock console methods to reduce noise in tests
const originalConsole = { ...console };

beforeEach(() => {
  // Reset console for each test
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  // Restore console after each test
  Object.assign(console, originalConsole);
});

// Global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidIdbKey(): R;
    }
  }
}

// Custom Jest matcher for IDBValidKey
expect.extend({
  toBeValidIdbKey(received: any) {
    const isValid = received !== null && received !== undefined && 
                   (typeof received === 'string' || typeof received === 'number' || 
                    received instanceof Date || Array.isArray(received));
    
    return {
      message: () => `expected ${received} to be a valid IDBValidKey`,
      pass: isValid,
    };
  },
});

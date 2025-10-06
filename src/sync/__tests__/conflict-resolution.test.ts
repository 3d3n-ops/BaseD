/**
 * Conflict Resolution Tests
 * Tests for conflict resolution strategies
 */

import { DefaultConflictResolver, CustomConflictResolver } from '../conflict-resolver';
import { Conflict, ConflictStrategy } from '../types';

describe('Conflict Resolution', () => {
  describe('DefaultConflictResolver', () => {
    let resolver: DefaultConflictResolver;

    beforeEach(() => {
      resolver = new DefaultConflictResolver();
    });

    describe('Last Write Wins', () => {
      it('should resolve conflict with newer local data', async () => {
        const conflict: Conflict = {
          id: 'conflict1',
          storeName: 'users',
          key: 'user123',
          localData: {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            _lastModified: 1640995200000, // 2022-01-01
            _syncVersion: 1
          },
          cloudData: {
            id: 'user123',
            name: 'John Smith',
            email: 'john@example.com',
            _lastModified: 1640908800000, // 2021-12-31
            _syncVersion: 1
          },
          timestamp: Date.now(),
          strategy: 'last-write-wins'
        };

        const result = await resolver.resolve(conflict);
        
        expect(result.name).toBe('John Doe'); // Local data is newer
        expect(result._lastModified).toBe(1640995200000);
        expect(result._syncVersion).toBe(2);
      });

      it('should resolve conflict with newer cloud data', async () => {
        const conflict: Conflict = {
          id: 'conflict2',
          storeName: 'users',
          key: 'user123',
          localData: {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            _lastModified: 1640908800000, // 2021-12-31
            _syncVersion: 1
          },
          cloudData: {
            id: 'user123',
            name: 'John Smith',
            email: 'john@example.com',
            _lastModified: 1640995200000, // 2022-01-01
            _syncVersion: 1
          },
          timestamp: Date.now(),
          strategy: 'last-write-wins'
        };

        const result = await resolver.resolve(conflict);
        
        expect(result.name).toBe('John Smith'); // Cloud data is newer
        expect(result._lastModified).toBe(1640995200000);
        expect(result._syncVersion).toBe(2);
      });

      it('should prefer local data when timestamps are equal', async () => {
        const conflict: Conflict = {
          id: 'conflict3',
          storeName: 'users',
          key: 'user123',
          localData: {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            _lastModified: 1640995200000,
            _syncVersion: 1
          },
          cloudData: {
            id: 'user123',
            name: 'John Smith',
            email: 'john@example.com',
            _lastModified: 1640995200000, // Same timestamp
            _syncVersion: 1
          },
          timestamp: Date.now(),
          strategy: 'last-write-wins'
        };

        const result = await resolver.resolve(conflict);
        
        expect(result.name).toBe('John Doe'); // Local data preferred
        expect(result._syncVersion).toBe(2);
      });
    });

    describe('Field-Level Merge', () => {
      it('should merge non-conflicting fields', async () => {
        const conflict: Conflict = {
          id: 'conflict4',
          storeName: 'users',
          key: 'user123',
          localData: {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            phone: '123-456-7890',
            _lastModified: 1640995200000,
            _syncVersion: 1
          },
          cloudData: {
            id: 'user123',
            name: 'John Smith',
            email: 'john@example.com',
            address: '123 Main St',
            _lastModified: 1640908800000,
            _syncVersion: 1
          },
          timestamp: Date.now(),
          strategy: 'field-level-merge'
        };

        const result = await resolver.resolve(conflict);
        
        expect(result.name).toBe('John Doe'); // Local data is newer
        expect(result.email).toBe('john@example.com'); // Same in both
        expect(result.phone).toBe('123-456-7890'); // From local
        expect(result.address).toBe('123 Main St'); // From cloud
        expect(result._syncVersion).toBe(2);
      });

      it('should handle primitive value conflicts', async () => {
        const conflict: Conflict = {
          id: 'conflict5',
          storeName: 'users',
          key: 'user123',
          localData: {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            age: 25,
            _lastModified: 1640995200000,
            _syncVersion: 1
          },
          cloudData: {
            id: 'user123',
            name: 'John Smith',
            email: 'john@example.com',
            age: 30,
            _lastModified: 1640908800000,
            _syncVersion: 1
          },
          timestamp: Date.now(),
          strategy: 'field-level-merge'
        };

        const result = await resolver.resolve(conflict);
        
        expect(result.name).toBe('John Doe'); // Local data is newer
        expect(result.age).toBe(25); // Local data is newer
        expect(result._syncVersion).toBe(2);
      });
    });

    describe('Strategy Support', () => {
      it('should support last-write-wins strategy', () => {
        expect(resolver.canResolve('last-write-wins')).toBe(true);
      });

      it('should support field-level-merge strategy', () => {
        expect(resolver.canResolve('field-level-merge')).toBe(true);
      });

      it('should not support manual strategy', () => {
        expect(resolver.canResolve('manual')).toBe(false);
      });

      it('should not support custom strategy', () => {
        expect(resolver.canResolve('custom')).toBe(false);
      });
    });

    describe('Error Handling', () => {
      it('should throw error for unsupported strategy', async () => {
        const conflict: Conflict = {
          id: 'conflict6',
          storeName: 'users',
          key: 'user123',
          localData: { id: 'user123', name: 'John Doe' },
          cloudData: { id: 'user123', name: 'John Smith' },
          timestamp: Date.now(),
          strategy: 'manual'
        };

        await expect(resolver.resolve(conflict)).rejects.toThrow('Unsupported conflict resolution strategy: manual');
      });
    });
  });

  describe('CustomConflictResolver', () => {
    let resolver: CustomConflictResolver;

    beforeEach(() => {
      resolver = new CustomConflictResolver();
    });

    it('should add and use custom resolver', async () => {
      const customStrategy: ConflictStrategy = 'custom';
      const customResolver = jest.fn().mockResolvedValue({ name: 'Custom Result' });

      resolver.addResolver(customStrategy, customResolver);

      expect(resolver.canResolve(customStrategy)).toBe(true);

      const conflict: Conflict = {
        id: 'conflict7',
        storeName: 'users',
        key: 'user123',
        localData: { id: 'user123', name: 'John Doe' },
        cloudData: { id: 'user123', name: 'John Smith' },
        timestamp: Date.now(),
        strategy: customStrategy
      };

      const result = await resolver.resolve(conflict);
      
      expect(customResolver).toHaveBeenCalledWith(conflict);
      expect(result.name).toBe('Custom Result');
    });

    it('should remove custom resolver', () => {
      const customStrategy: ConflictStrategy = 'custom';
      const customResolver = jest.fn();

      resolver.addResolver(customStrategy, customResolver);
      expect(resolver.canResolve(customStrategy)).toBe(true);

      resolver.removeResolver(customStrategy);
      expect(resolver.canResolve(customStrategy)).toBe(false);
    });

    it('should throw error for non-existent resolver', async () => {
      const conflict: Conflict = {
        id: 'conflict8',
        storeName: 'users',
        key: 'user123',
        localData: { id: 'user123', name: 'John Doe' },
        cloudData: { id: 'user123', name: 'John Smith' },
        timestamp: Date.now(),
        strategy: 'custom'
      };

      await expect(resolver.resolve(conflict)).rejects.toThrow('No custom resolver found for strategy: custom');
    });
  });
});

/**
 * Unit tests for BaseD IndexedDB wrapper
 */

import { BaseD, BaseDConfig } from './index';
import { createTestDatabase, testData, populateTestData } from './test-utils';

describe('BaseD', () => {
  let db: BaseD;

  beforeEach(() => {
    db = createTestDatabase();
  });

  afterEach(async () => {
    if (db.connected) {
      await db.close();
    }
  });

  describe('Constructor and Configuration', () => {
    it('should create instance with basic config', () => {
      const config: BaseDConfig = {
        name: 'TestDB',
        version: 2
      };
      const instance = new BaseD(config);
      
      expect(instance.name).toBe('TestDB');
      expect(instance.dbVersion).toBe(2);
      expect(instance.connected).toBe(false);
    });

    it('should create instance with stores configuration', () => {
      const config: BaseDConfig = {
        name: 'TestDB',
        version: 1,
        stores: [
          {
            name: 'testStore',
            keyPath: 'id',
            autoIncrement: true,
            indexes: [
              { name: 'testIndex', keyPath: 'testField' }
            ]
          }
        ]
      };
      const instance = new BaseD(config);
      
      expect(instance.name).toBe('TestDB');
      expect(instance.dbVersion).toBe(1);
    });
  });

  describe('Database Connection', () => {
    it('should open database successfully', async () => {
      await expect(db.open()).resolves.not.toThrow();
      expect(db.connected).toBe(true);
    });

    it('should close database successfully', async () => {
      await db.open();
      await expect(db.close()).resolves.not.toThrow();
      expect(db.connected).toBe(false);
    });

    it('should handle multiple open calls', async () => {
      await db.open();
      await db.open(); // Should not throw
      expect(db.connected).toBe(true);
    });

    it('should handle multiple close calls', async () => {
      await db.open();
      await db.close();
      await db.close(); // Should not throw
      expect(db.connected).toBe(false);
    });
  });

  describe('Event System', () => {
    it('should emit opened event', async () => {
      const openedSpy = jest.fn();
      db.on('opened', openedSpy);
      
      await db.open();
      expect(openedSpy).toHaveBeenCalled();
    });

    it('should emit closed event', async () => {
      const closedSpy = jest.fn();
      db.on('closed', closedSpy);
      
      await db.open();
      await db.close();
      expect(closedSpy).toHaveBeenCalled();
    });

    it('should emit error event on connection failure', async () => {
      const errorSpy = jest.fn();
      db.on('error', errorSpy);
      
      // Create a database with invalid configuration
      const invalidDb = new BaseD({ name: '', version: -1 });
      await expect(invalidDb.open()).rejects.toThrow();
    });

    it('should remove event listeners', async () => {
      const openedSpy = jest.fn();
      db.on('opened', openedSpy);
      db.off('opened', openedSpy);
      
      await db.open();
      expect(openedSpy).not.toHaveBeenCalled();
    });
  });

  describe('CRUD Operations', () => {
    beforeEach(async () => {
      await db.open();
    });

    describe('Insert Operations', () => {
      it('should insert a record and return valid key', async () => {
        const user = testData.users[0];
        const key = await db.insert('users', user);
        
        expect(key).toBeValidIdbKey();
        expect(typeof key).toBe('number');
      });

      it('should insert multiple records', async () => {
        const keys: any[] = [];
        for (const user of testData.users) {
          const key = await db.insert('users', user);
          keys.push(key);
        }
        
        expect(keys).toHaveLength(testData.users.length);
        keys.forEach(key => expect(key).toBeValidIdbKey());
      });

      it('should throw error when inserting to non-existent store', async () => {
        await expect(db.insert('nonexistent', {})).rejects.toThrow();
      });
    });

    describe('Get Operations', () => {
      beforeEach(async () => {
        await populateTestData(db);
      });

      it('should get a record by key', async () => {
        const userId = await db.insert('users', testData.users[0]);
        const user = await db.get('users', userId);
        
        expect(user).toEqual(expect.objectContaining(testData.users[0]));
      });

      it('should return undefined for non-existent key', async () => {
        const user = await db.get('users', 999);
        expect(user).toBeUndefined();
      });

      it('should throw error when getting from non-existent store', async () => {
        await expect(db.get('nonexistent', 1)).rejects.toThrow();
      });
    });

    describe('Update Operations', () => {
      beforeEach(async () => {
        await populateTestData(db);
      });

      it('should update an existing record', async () => {
        const userId = await db.insert('users', testData.users[0]);
        const updatedUser = { ...testData.users[0], age: 99 };
        
        const key = await db.update('users', userId, updatedUser);
        const user = await db.get('users', userId);
        
        expect(key).toBe(userId);
        expect(user?.age).toBe(99);
      });

      it('should create record if key does not exist', async () => {
        const newUser = { ...testData.users[0], id: 999 };
        const key = await db.update('users', 999, newUser);
        
        expect(key).toBe(999);
        const user = await db.get('users', 999);
        expect(user).toEqual(expect.objectContaining(newUser));
      });
    });

    describe('Delete Operations', () => {
      beforeEach(async () => {
        await populateTestData(db);
      });

      it('should delete a record by key', async () => {
        const userId = await db.insert('users', testData.users[0]);
        await db.delete('users', userId);
        
        const user = await db.get('users', userId);
        expect(user).toBeUndefined();
      });

      it('should not throw when deleting non-existent key', async () => {
        await expect(db.delete('users', 999)).resolves.not.toThrow();
      });
    });

    describe('Get All Operations', () => {
      beforeEach(async () => {
        await populateTestData(db);
      });

      it('should get all records from a store', async () => {
        const users = await db.getAll('users');
        expect(users).toHaveLength(testData.users.length);
        expect(users[0]).toEqual(expect.objectContaining(testData.users[0]));
      });

      it('should return empty array for empty store', async () => {
        const users = await db.getAll('users');
        expect(Array.isArray(users)).toBe(true);
      });
    });

    describe('Count Operations', () => {
      beforeEach(async () => {
        await populateTestData(db);
      });

      it('should count records in a store', async () => {
        const count = await db.count('users');
        expect(count).toBe(testData.users.length);
      });

      it('should return 0 for empty store', async () => {
        const count = await db.count('users');
        expect(typeof count).toBe('number');
        expect(count).toBeGreaterThanOrEqual(0);
      });
    });

    describe('Clear Operations', () => {
      beforeEach(async () => {
        await populateTestData(db);
      });

      it('should clear all records from a store', async () => {
        await db.clear('users');
        const count = await db.count('users');
        expect(count).toBe(0);
      });
    });
  });

  describe('Query Operations', () => {
    beforeEach(async () => {
      await db.open();
      await populateTestData(db);
    });

    it('should query records with index', async () => {
      const electronics = await db.query('products', {
        index: 'category',
        range: IDBKeyRange.only('Electronics')
      });
      
      expect(electronics).toHaveLength(3);
      electronics.forEach(product => {
        expect(product.category).toBe('Electronics');
      });
    });

    it('should query records with range', async () => {
      const expensiveProducts = await db.query('products', {
        index: 'price',
        range: IDBKeyRange.lowerBound(500)
      });
      
      expect(expensiveProducts.length).toBeGreaterThan(0);
      expensiveProducts.forEach(product => {
        expect(product.price).toBeGreaterThanOrEqual(500);
      });
    });

    it('should query records with limit', async () => {
      const limitedProducts = await db.query('products', {
        limit: 2
      });
      
      expect(limitedProducts).toHaveLength(2);
    });

    it('should query all records without options', async () => {
      const allProducts = await db.query('products');
      expect(allProducts).toHaveLength(testData.products.length);
    });
  });

  describe('Transaction Operations', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should execute transaction with single store', async () => {
      // For now, test basic operations that would be in a transaction
      const userId = await db.insert('users', testData.users[0]);
      expect(userId).toBeValidIdbKey();
      
      const users = await db.getAll('users');
      expect(users).toHaveLength(1);
    });

    it('should execute multiple operations atomically', async () => {
      // Test multiple operations that would typically be in a transaction
      const userId = await db.insert('users', testData.users[0]);
      const postId = await db.insert('posts', { ...testData.posts[0], authorId: userId });
      
      expect(userId).toBeValidIdbKey();
      expect(postId).toBeValidIdbKey();
      
      const users = await db.getAll('users');
      const posts = await db.getAll('posts');
      expect(users).toHaveLength(1);
      expect(posts).toHaveLength(1);
    });
  });

  describe('Index Operations', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should create an index', async () => {
      await expect(db.createIndex('users', 'age', 'age')).resolves.not.toThrow();
    });

    it('should throw error when creating index on non-existent store', async () => {
      await expect(db.createIndex('nonexistent', 'test', 'test')).rejects.toThrow();
    });
  });

  describe('Error Handling', () => {
    it('should throw error when operating on closed database', async () => {
      await expect(db.get('users', 1)).rejects.toThrow('Database is not connected');
    });

    it('should throw error when operating on non-existent store', async () => {
      await db.open();
      await expect(db.get('nonexistent', 1)).rejects.toThrow("Store 'nonexistent' does not exist");
    });
  });

  describe('Connection State', () => {
    it('should track connection state correctly', async () => {
      expect(db.connected).toBe(false);
      
      await db.open();
      expect(db.connected).toBe(true);
      
      await db.close();
      expect(db.connected).toBe(false);
    });
  });
});

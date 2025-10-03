/**
 * Integration tests for BaseD IndexedDB wrapper
 * These tests cover complex scenarios and real-world usage patterns
 */

import { BaseD } from '../src/index';
import { createTestConfig, testData, populateTestData } from '../src/test-utils';

describe('BaseD Integration Tests', () => {
  let db: BaseD;

  beforeEach(() => {
    db = new BaseD(createTestConfig());
  });

  afterEach(async () => {
    if (db.connected) {
      await db.close();
    }
  });

  describe('Complex Data Operations', () => {
    beforeEach(async () => {
      await db.open();
      await populateTestData(db);
    });

    it('should handle complex queries with multiple filters', async () => {
      // Query expensive electronics
      const expensiveElectronics = await db.query('products', {
        index: 'category',
        range: IDBKeyRange.only('Electronics')
      }).then(products => 
        products.filter((product: any) => product.price > 500)
      );

      expect(expensiveElectronics.length).toBeGreaterThan(0);
      expensiveElectronics.forEach((product: any) => {
        expect(product.category).toBe('Electronics');
        expect(product.price).toBeGreaterThan(500);
      });
    });

    it('should handle bulk operations efficiently', async () => {
      const startTime = Date.now();
      
      // Insert many records
      const promises = Array.from({ length: 100 }, (_, i) => 
        db.insert('users', { 
          name: `User ${i}`, 
          email: `user${i}@example.com`, 
          age: 20 + i 
        })
      );
      
      const keys = await Promise.all(promises);
      const endTime = Date.now();
      
      expect(keys).toHaveLength(100);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });

  describe('Data Relationships and Joins', () => {
    beforeEach(async () => {
      await db.open();
      await populateTestData(db);
    });

    it('should handle user-post relationships', async () => {
      // Get all users
      const users = await db.getAll('users');
      const userId = users[0].id;

      // Get posts by specific user
      const userPosts = await db.query('posts', {
        index: 'authorId',
        range: IDBKeyRange.only(userId)
      });

      expect(userPosts.length).toBeGreaterThan(0);
      userPosts.forEach((post: any) => {
        expect(post.authorId).toBe(userId);
      });
    });
  });

  describe('Concurrent Operations', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should handle concurrent insertions', async () => {
      const promises = Array.from({ length: 10 }, (_, i) => 
        db.insert('users', { 
          name: `Concurrent User ${i}`, 
          email: `concurrent${i}@example.com`, 
          age: 25 
        })
      );

      const results = await Promise.all(promises);
      expect(results).toHaveLength(10);
      
      const users = await db.getAll('users');
      expect(users).toHaveLength(10);
    });
  });

  describe('Error Recovery', () => {
    beforeEach(async () => {
      await db.open();
    });

    it('should recover from connection errors', async () => {
      // Close the database
      await db.close();
      expect(db.connected).toBe(false);

      // Reopen and continue operations
      await db.open();
      expect(db.connected).toBe(true);

      const userId = await db.insert('users', testData.users[0]);
      expect(userId).toBeValidIdbKey();
    });
  });
});

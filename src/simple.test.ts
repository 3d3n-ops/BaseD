/**
 * Simple tests for BaseD IndexedDB wrapper
 * These tests focus on basic functionality without complex setup
 */

import { BaseD, BaseDConfig } from './index';

describe('BaseD Simple Tests', () => {
  let db: BaseD;

  beforeEach(() => {
    // Create a fresh database instance for each test
    const config: BaseDConfig = {
      name: `TestDB_${Date.now()}_${Math.random()}`,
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
    db = new BaseD(config);
  });

  afterEach(async () => {
    if (db.connected) {
      await db.close();
    }
  });

  describe('Basic Operations', () => {
    it('should open and close database', async () => {
      await db.open();
      expect(db.connected).toBe(true);
      
      await db.close();
      expect(db.connected).toBe(false);
    });

    it('should insert and retrieve a record', async () => {
      await db.open();
      
      const user = { name: 'John Doe', email: 'john@example.com', age: 30 };
      const key = await db.insert('users', user);
      
      expect(key).toBeValidIdbKey();
      
      const retrieved = await db.get('users', key);
      expect(retrieved).toEqual(expect.objectContaining(user));
    });

    it('should update a record', async () => {
      await db.open();
      
      const user = { name: 'John Doe', email: 'john@example.com', age: 30 };
      const key = await db.insert('users', user);
      
      const updatedUser = { ...user, id: key, age: 31 };
      await db.update('users', key, updatedUser);
      
      const retrieved = await db.get('users', key);
      expect(retrieved?.age).toBe(31);
    });

    it('should delete a record', async () => {
      await db.open();
      
      const user = { name: 'John Doe', email: 'john@example.com', age: 30 };
      const key = await db.insert('users', user);
      
      await db.delete('users', key);
      
      const retrieved = await db.get('users', key);
      expect(retrieved).toBeUndefined();
    });

    it('should get all records', async () => {
      await db.open();
      
      const users = [
        { name: 'John Doe', email: 'john@example.com', age: 30 },
        { name: 'Jane Smith', email: 'jane@example.com', age: 25 }
      ];
      
      for (const user of users) {
        await db.insert('users', user);
      }
      
      const allUsers = await db.getAll('users');
      expect(allUsers).toHaveLength(2);
    });

    it('should count records', async () => {
      await db.open();
      
      const user = { name: 'John Doe', email: 'john@example.com', age: 30 };
      await db.insert('users', user);
      
      const count = await db.count('users');
      expect(count).toBe(1);
    });

    it('should clear all records', async () => {
      await db.open();
      
      const user = { name: 'John Doe', email: 'john@example.com', age: 30 };
      await db.insert('users', user);
      
      await db.clear('users');
      
      const count = await db.count('users');
      expect(count).toBe(0);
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
  });
});

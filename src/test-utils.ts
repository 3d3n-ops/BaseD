/**
 * Test utilities for BaseD testing
 */

import { BaseD, BaseDConfig } from './index';

export interface TestUser {
  id?: number;
  name: string;
  email: string;
  age: number;
}

export interface TestPost {
  id?: number;
  title: string;
  content: string;
  authorId: number;
  createdAt: Date;
}

export interface TestProduct {
  id?: number;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
}

/**
 * Creates a test database configuration
 */
export function createTestConfig(): BaseDConfig {
  return {
    name: 'TestDB',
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
      },
      {
        name: 'posts',
        keyPath: 'id',
        autoIncrement: true,
        indexes: [
          { name: 'authorId', keyPath: 'authorId' },
          { name: 'createdAt', keyPath: 'createdAt' }
        ]
      },
      {
        name: 'products',
        keyPath: 'id',
        autoIncrement: true,
        indexes: [
          { name: 'category', keyPath: 'category' },
          { name: 'price', keyPath: 'price' },
          { name: 'name', keyPath: 'name' }
        ]
      }
    ]
  };
}

/**
 * Creates a test database instance
 */
export function createTestDatabase(): BaseD {
  return new BaseD(createTestConfig());
}

/**
 * Creates sample test data
 */
export const testData = {
  users: [
    { name: 'John Doe', email: 'john@example.com', age: 30 },
    { name: 'Jane Smith', email: 'jane@example.com', age: 25 },
    { name: 'Bob Johnson', email: 'bob@example.com', age: 35 }
  ] as TestUser[],

  posts: [
    { title: 'First Post', content: 'This is the first post', authorId: 1, createdAt: new Date('2023-01-01') },
    { title: 'Second Post', content: 'This is the second post', authorId: 1, createdAt: new Date('2023-01-02') },
    { title: 'Third Post', content: 'This is the third post', authorId: 2, createdAt: new Date('2023-01-03') }
  ] as TestPost[],

  products: [
    { name: 'Laptop', category: 'Electronics', price: 999.99, inStock: true },
    { name: 'Phone', category: 'Electronics', price: 699.99, inStock: true },
    { name: 'Book', category: 'Education', price: 19.99, inStock: false },
    { name: 'Tablet', category: 'Electronics', price: 499.99, inStock: true },
    { name: 'Pen', category: 'Office', price: 2.99, inStock: true }
  ] as TestProduct[]
};

/**
 * Populates a database with test data
 */
export async function populateTestData(db: BaseD): Promise<{
  userIds: number[];
  postIds: number[];
  productIds: number[];
}> {
  const userIds: number[] = [];
  const postIds: number[] = [];
  const productIds: number[] = [];

  // Insert users
  for (const user of testData.users) {
    const id = await db.insert('users', user);
    userIds.push(id as number);
  }

  // Insert posts (update authorId to match actual user IDs)
  for (let i = 0; i < testData.posts.length; i++) {
    const post = { ...testData.posts[i], authorId: userIds[0] }; // All posts by first user
    const id = await db.insert('posts', post);
    postIds.push(id as number);
  }

  // Insert products
  for (const product of testData.products) {
    const id = await db.insert('products', product);
    productIds.push(id as number);
  }

  return { userIds, postIds, productIds };
}

/**
 * Waits for a specified amount of time
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Creates a promise that rejects after a timeout
 */
export function timeoutPromise<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error('Operation timed out')), ms)
    )
  ]);
}

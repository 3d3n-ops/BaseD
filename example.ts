/**
 * BasedDB Usage Examples
 * This file demonstrates how to use the BasedDB framework
 */

import { BasedDB, BasedDBConfig, StoreConfig } from './src/index';

// Example 1: Basic setup and usage
async function basicExample() {
  // Configure the database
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
      },
      {
        name: 'posts',
        keyPath: 'id',
        autoIncrement: true,
        indexes: [
          { name: 'authorId', keyPath: 'authorId' },
          { name: 'createdAt', keyPath: 'createdAt' }
        ]
      }
    ]
  };

  // Create database instance
  const db = new BasedDB(config);

  // Set up event listeners
  db.on('opened', () => console.log('Database opened'));
  db.on('error', (error) => console.error('Database error:', error));
  db.on('closed', () => console.log('Database closed'));

  try {
    // Open the database
    await db.open();

    // Insert a user
    const userId = await db.insert('users', {
      name: 'John Doe',
      email: 'john@example.com',
      age: 30
    });
    console.log('User inserted with ID:', userId);

    // Get the user
    const user = await db.get('users', userId);
    console.log('Retrieved user:', user);

    // Update the user
    await db.update('users', userId, {
      ...user,
      age: 31
    });

    // Insert a post
    const postId = await db.insert('posts', {
      title: 'My First Post',
      content: 'This is the content of my first post',
      authorId: userId,
      createdAt: new Date()
    });

    // Query posts by author
    const userPosts = await db.query('posts', {
      index: 'authorId',
      range: IDBKeyRange.only(userId)
    });
    console.log('User posts:', userPosts);

    // Get all users
    const allUsers = await db.getAll('users');
    console.log('All users:', allUsers);

    // Count users
    const userCount = await db.count('users');
    console.log('Total users:', userCount);

    // Use transactions for multiple operations
    await db.transaction(['users', 'posts'], (transaction) => {
      const userStore = transaction.objectStore('users');
      const postStore = transaction.objectStore('posts');
      
      // Add multiple operations here
      userStore.add({ name: 'Jane Doe', email: 'jane@example.com' });
      postStore.add({ title: 'Another Post', authorId: userId });
    });

  } catch (error) {
    console.error('Database operation failed:', error);
  } finally {
    // Close the database
    await db.close();
  }
}

// Example 2: Advanced querying
async function advancedQueryExample() {
  const db = new BasedDB({
    name: 'QueryDB',
    version: 1,
    stores: [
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
  });

  await db.open();

  // Insert sample products
  const products = [
    { name: 'Laptop', category: 'Electronics', price: 999.99, inStock: true },
    { name: 'Phone', category: 'Electronics', price: 699.99, inStock: true },
    { name: 'Book', category: 'Education', price: 19.99, inStock: false },
    { name: 'Tablet', category: 'Electronics', price: 499.99, inStock: true },
    { name: 'Pen', category: 'Office', price: 2.99, inStock: true }
  ];

  for (const product of products) {
    await db.insert('products', product);
  }

  // Query products by category
  const electronics = await db.query('products', {
    index: 'category',
    range: IDBKeyRange.only('Electronics')
  });
  console.log('Electronics:', electronics);

  // Query products by price range
  const expensiveProducts = await db.query('products', {
    index: 'price',
    range: IDBKeyRange.lowerBound(500)
  });
  console.log('Expensive products:', expensiveProducts);

  // Query with limit
  const limitedProducts = await db.query('products', {
    limit: 3
  });
  console.log('Limited products:', limitedProducts);

  await db.close();
}

// Example 3: Error handling and connection management
async function errorHandlingExample() {
  const db = new BasedDB({
    name: 'ErrorDB',
    version: 1,
    stores: [
      {
        name: 'test',
        keyPath: 'id',
        autoIncrement: true
      }
    ]
  });

  // Set up error handling
  db.on('error', (error) => {
    console.error('Database error occurred:', error.message);
  });

  try {
    await db.open();
    
    // This will throw an error if database is not connected
    if (!db.connected) {
      throw new Error('Database is not connected');
    }

    // This will throw an error because store doesn't exist
    try {
      await db.get('nonexistent', 1);
    } catch (error) {
      console.log('Expected error for nonexistent store:', error.message);
    }

    // This will throw an error because key doesn't exist
    try {
      await db.get('test', 999);
    } catch (error) {
      console.log('Expected error for nonexistent key:', error.message);
    }

  } catch (error) {
    console.error('Operation failed:', error);
  } finally {
    await db.close();
  }
}

// Run examples
if (typeof window !== 'undefined') {
  // Browser environment
  document.addEventListener('DOMContentLoaded', async () => {
    console.log('Running BasedDB examples...');
    await basicExample();
    await advancedQueryExample();
    await errorHandlingExample();
  });
} else {
  // Node.js environment (for testing)
  console.log('BasedDB examples would run here in a browser environment');
}

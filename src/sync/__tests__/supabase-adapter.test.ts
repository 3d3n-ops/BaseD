/**
 * Supabase Adapter Tests
 * Unit tests for the Supabase cloud adapter
 */

import { SupabaseAdapter } from '../adapters/supabase-adapter';
import { CloudCredentials, SyncOperation, CloudChange } from '../types';

// Mock Supabase client
const mockSupabaseClient = {
  from: jest.fn(),
  channel: jest.fn(),
  auth: {
    getUser: jest.fn()
  }
};

// Mock the Supabase client creation
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient)
}));

describe('SupabaseAdapter', () => {
  let adapter: SupabaseAdapter;
  let mockCredentials: CloudCredentials;

  beforeEach(() => {
    mockCredentials = {
      url: 'https://test.supabase.co',
      anonKey: 'test-anon-key'
    };
    adapter = new SupabaseAdapter(mockCredentials);
    
    // Reset mocks
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await adapter.disconnect();
  });

  describe('Connection Management', () => {
    it('should connect successfully', async () => {
      // Mock successful connection
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: null })
          })
        })
      });

      await expect(adapter.connect()).resolves.not.toThrow();
      expect(adapter.isConnected()).toBe(true);
    });

    it('should handle connection errors', async () => {
      // Mock connection error
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ 
              data: null, 
              error: { message: 'Connection failed', code: 'CONNECTION_ERROR' }
            })
          })
        })
      });

      await expect(adapter.connect()).rejects.toThrow('Failed to connect to Supabase');
      expect(adapter.isConnected()).toBe(false);
    });

    it('should disconnect successfully', async () => {
      await adapter.connect();
      await expect(adapter.disconnect()).resolves.not.toThrow();
      expect(adapter.isConnected()).toBe(false);
    });
  });

  describe('Sync Operations', () => {
    beforeEach(async () => {
      // Set up successful connection
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: null })
          })
        }),
        insert: jest.fn().mockResolvedValue({ data: null, error: null }),
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ data: null, error: null })
        }),
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ data: null, error: null })
        }),
        upsert: jest.fn().mockResolvedValue({ data: null, error: null })
      });

      await adapter.connect();
    });

    it('should sync create operations', async () => {
      const operations: SyncOperation[] = [
        {
          id: 'op1',
          type: 'create',
          storeName: 'users',
          data: { name: 'John Doe', email: 'john@example.com' },
          timestamp: Date.now(),
          retryCount: 0,
          status: 'pending'
        }
      ];

      const result = await adapter.sync(operations);
      
      expect(result.success).toBe(true);
      expect(result.operations).toHaveLength(1);
      expect(result.operations[0].status).toBe('completed');
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('users');
    });

    it('should sync update operations', async () => {
      const operations: SyncOperation[] = [
        {
          id: 'op2',
          type: 'update',
          storeName: 'users',
          key: 'user123',
          data: { name: 'Jane Doe', email: 'jane@example.com' },
          timestamp: Date.now(),
          retryCount: 0,
          status: 'pending'
        }
      ];

      const result = await adapter.sync(operations);
      
      expect(result.success).toBe(true);
      expect(result.operations).toHaveLength(1);
      expect(result.operations[0].status).toBe('completed');
    });

    it('should sync delete operations', async () => {
      const operations: SyncOperation[] = [
        {
          id: 'op3',
          type: 'delete',
          storeName: 'users',
          key: 'user123',
          timestamp: Date.now(),
          retryCount: 0,
          status: 'pending'
        }
      ];

      const result = await adapter.sync(operations);
      
      expect(result.success).toBe(true);
      expect(result.operations).toHaveLength(1);
      expect(result.operations[0].status).toBe('completed');
    });

    it('should handle sync errors', async () => {
      // Mock error response
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: null })
          })
        }),
        insert: jest.fn().mockResolvedValue({ 
          data: null, 
          error: { message: 'Insert failed', code: 'INSERT_ERROR' }
        })
      });

      const operations: SyncOperation[] = [
        {
          id: 'op4',
          type: 'create',
          storeName: 'users',
          data: { name: 'John Doe' },
          timestamp: Date.now(),
          retryCount: 0,
          status: 'pending'
        }
      ];

      const result = await adapter.sync(operations);
      
      expect(result.success).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].message).toContain('Insert failed');
    });
  });

  describe('Real-time Subscriptions', () => {
    beforeEach(async () => {
      // Set up successful connection
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: null })
          })
        })
      });

      await adapter.connect();
    });

    it('should subscribe to real-time changes', () => {
      const mockCallback = jest.fn();
      const mockSubscription = {
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue({
        on: jest.fn().mockReturnValue({
          subscribe: jest.fn().mockReturnValue(mockSubscription)
        })
      });

      adapter.subscribe(mockCallback);

      expect(mockSupabaseClient.channel).toHaveBeenCalledWith('baseddb-sync');
    });

    it('should unsubscribe from real-time changes', () => {
      const mockCallback = jest.fn();
      const mockSubscription = {
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue({
        on: jest.fn().mockReturnValue({
          subscribe: jest.fn().mockReturnValue(mockSubscription)
        })
      });

      adapter.subscribe(mockCallback);
      adapter.unsubscribe();

      expect(mockSubscription.unsubscribe).toHaveBeenCalled();
    });
  });

  describe('Sync Metadata', () => {
    beforeEach(async () => {
      // Set up successful connection
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: null })
          }),
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ 
              data: { last_sync_timestamp: 1234567890 }, 
              error: null 
            })
          })
        }),
        upsert: jest.fn().mockResolvedValue({ data: null, error: null })
      });

      await adapter.connect();
    });

    it('should get last sync timestamp', async () => {
      const timestamp = await adapter.getLastSyncTimestamp('users');
      expect(timestamp).toBe(1234567890);
    });

    it('should set last sync timestamp', async () => {
      await adapter.setLastSyncTimestamp('users', 1234567890);
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('_sync_metadata');
    });
  });
});

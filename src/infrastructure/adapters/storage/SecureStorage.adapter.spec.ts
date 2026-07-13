import { SecureStorageAdapter } from './SecureStorage.adapter';
import * as SecureStore from 'expo-secure-store';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('SecureStorageAdapter', () => {
  let adapter: SecureStorageAdapter;

  beforeEach(() => {
    adapter = new SecureStorageAdapter();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save data to secure store', async () => {
      await adapter.save('test-key', 'test-value');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('test-key', 'test-value');
    });
  });

  describe('get', () => {
    it('should get data from secure store', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('test-value');
      const result = await adapter.get('test-key');
      expect(SecureStore.getItemAsync).toHaveBeenCalledWith('test-key');
      expect(result).toBe('test-value');
    });

    it('should return null if data does not exist', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
      const result = await adapter.get('test-key');
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete data from secure store', async () => {
      await adapter.delete('test-key');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('test-key');
    });
  });
});

import { SecureStorage } from './secure-storage';
import * as SecureStore from 'expo-secure-store';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('SecureStorage', () => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('save', () => {
    it('should save data as JSON string', async () => {
      const data = { id: 1 };
      await SecureStorage.save('key', data);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('key', JSON.stringify(data));
    });

    it('should handle errors gracefully', async () => {
      (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(new Error('error'));
      await SecureStorage.save('key', 'value');
      expect(consoleErrorSpy).toHaveBeenCalledWith('SecureStore save error:', expect.any(Error));
    });
  });

  describe('get', () => {
    it('should return parsed data if exists', async () => {
      const data = { id: 1 };
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(JSON.stringify(data));
      const result = await SecureStorage.get('key');
      expect(result).toEqual(data);
    });

    it('should return null if no data exists', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
      const result = await SecureStorage.get('key');
      expect(result).toBeNull();
    });

    it('should handle errors gracefully and return null', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockRejectedValueOnce(new Error('error'));
      const result = await SecureStorage.get('key');
      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalledWith('SecureStore get error:', expect.any(Error));
    });
  });

  describe('delete', () => {
    it('should delete data', async () => {
      await SecureStorage.delete('key');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('key');
    });

    it('should handle errors gracefully', async () => {
      (SecureStore.deleteItemAsync as jest.Mock).mockRejectedValueOnce(new Error('error'));
      await SecureStorage.delete('key');
      expect(consoleErrorSpy).toHaveBeenCalledWith('SecureStore delete error:', expect.any(Error));
    });
  });
});

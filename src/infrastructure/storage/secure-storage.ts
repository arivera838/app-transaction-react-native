import * as SecureStore from 'expo-secure-store';

export const SecureStorage = {
  async save(key: string, value: any) {
    try {
      await SecureStore.setItemAsync(key, JSON.stringify(value));
    } catch (error) {
      console.error('SecureStore save error:', error);
    }
  },
  async get<T>(key: string): Promise<T | null> {
    try {
      const result = await SecureStore.getItemAsync(key);
      if (result) {
        return JSON.parse(result) as T;
      }
      return null;
    } catch (error) {
      console.error('SecureStore get error:', error);
      return null;
    }
  },
  async delete(key: string) {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('SecureStore delete error:', error);
    }
  }
};

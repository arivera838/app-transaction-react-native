import * as SecureStore from 'expo-secure-store';
import type { SecureStoragePort } from '@domain/ports';

/**
 * Secure storage adapter using expo-secure-store.
 * - iOS: Uses Keychain Services (hardware-encrypted)
 * - Android: Uses EncryptedSharedPreferences (Android Keystore)
 *
 * Only for small key-value pairs (tokens, sensitive IDs).
 * Never store raw card data — only Wompi tokens.
 */
export class SecureStorageAdapter implements SecureStoragePort {
  async save(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  }

  async get(key: string): Promise<string | null> {
    return await SecureStore.getItemAsync(key);
  }

  async delete(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  }
}

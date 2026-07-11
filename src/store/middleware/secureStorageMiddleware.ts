import { Middleware } from '@reduxjs/toolkit';
import { setPaymentToken, setAcceptanceData, resetOnboarding } from '../slices/onboarding.slice';
import { SecureStorageAdapter } from '@infrastructure/adapters/storage/SecureStorage.adapter';

const secureStorage = new SecureStorageAdapter();

const PAYMENT_TOKEN_KEY = 'secure_payment_token';
const ACCEPTANCE_TOKEN_KEY = 'secure_acceptance_token';

/**
 * Middleware to automatically persist sensitive tokens to Expo SecureStorage
 * when they are updated in the Redux store, and clear them on reset.
 */
export const secureStorageMiddleware: Middleware = (store) => (next) => (action: any) => {
  const result = next(action);

  if (setPaymentToken.match(action)) {
    secureStorage.save(PAYMENT_TOKEN_KEY, action.payload).catch(console.error);
  }

  if (setAcceptanceData.match(action)) {
    secureStorage.save(ACCEPTANCE_TOKEN_KEY, action.payload.token).catch(console.error);
  }

  if (resetOnboarding.match(action)) {
    Promise.all([
      secureStorage.delete(PAYMENT_TOKEN_KEY),
      secureStorage.delete(ACCEPTANCE_TOKEN_KEY),
    ]).catch(console.error);
  }

  return result;
};

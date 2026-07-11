import { configureStore } from '@reduxjs/toolkit';
import { productApi } from './api/productApi';
import { transactionApi } from './api/transactionApi';
import { wompiApi } from './api/wompiApi';
import onboardingReducer from './slices/onboarding.slice';
import { secureStorageMiddleware } from './middleware/secureStorageMiddleware';

export const store = configureStore({
  reducer: {
    onboarding: onboardingReducer,
    [productApi.reducerPath]: productApi.reducer,
    [transactionApi.reducerPath]: transactionApi.reducer,
    [wompiApi.reducerPath]: wompiApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(
      productApi.middleware,
      transactionApi.middleware,
      wompiApi.middleware,
      secureStorageMiddleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

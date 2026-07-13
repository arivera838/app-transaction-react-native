import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import * as Crypto from 'expo-crypto';
import type { Product } from '@domain/entities';
import type { TransactionResponseDto } from '@store/api/transactionApi';

export interface CustomerInfo {
  email: string;
  fullName: string;
}

interface OnboardingState {
  accountId: string;
  currentStep: number;
  customerInfo: CustomerInfo | null;
  cart: { product: Product; quantity: number }[];
  paymentToken: string | null;
  acceptanceToken: string | null;
  acceptancePermalink: string | null;
  transactionResult: TransactionResponseDto | null;
  isProcessing: boolean;
  error: string | null;
}

const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const initialState: OnboardingState = {
  accountId: generateId(),
  currentStep: 0,
  customerInfo: null,
  cart: [],
  paymentToken: null,
  acceptanceToken: null,
  acceptancePermalink: null,
  transactionResult: null,
  isProcessing: false,
  error: null,
};

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    setCurrentStep(state, action: PayloadAction<number>) {
      state.currentStep = action.payload;
    },
    nextStep(state) {
      state.currentStep = Math.min(state.currentStep + 1, 3);
    },
    prevStep(state) {
      state.currentStep = Math.max(state.currentStep - 1, 0);
    },
    setCustomerInfo(state, action: PayloadAction<CustomerInfo>) {
      state.customerInfo = action.payload;
    },
    updateCartItem(state, action: PayloadAction<{ product: Product; quantity: number }>) {
      const { product, quantity } = action.payload;
      const existingItem = state.cart.find(item => item.product.id === product.id);
      
      if (quantity <= 0) {
        state.cart = state.cart.filter(item => item.product.id !== product.id);
      } else if (existingItem) {
        existingItem.quantity = quantity;
      } else {
        state.cart.push({ product, quantity });
      }
    },
    setPaymentToken(state, action: PayloadAction<string>) {
      state.paymentToken = action.payload;
    },
    setAcceptanceData(state, action: PayloadAction<{ token: string; permalink: string }>) {
      state.acceptanceToken = action.payload.token;
      state.acceptancePermalink = action.payload.permalink;
    },
    setTransactionResult(state, action: PayloadAction<TransactionResponseDto>) {
      state.transactionResult = action.payload;
      state.isProcessing = false;
    },
    setProcessing(state, action: PayloadAction<boolean>) {
      state.isProcessing = action.payload;
      if (action.payload) {
        state.error = null;
      }
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.isProcessing = false;
    },
    resetOnboarding() {
      return { ...initialState, accountId: generateId() };
    },
  },
});

export const {
  setCurrentStep,
  nextStep,
  prevStep,
  setCustomerInfo,
  updateCartItem,
  setPaymentToken,
  setAcceptanceData,
  setTransactionResult,
  setProcessing,
  setError,
  resetOnboarding,
} = onboardingSlice.actions;

export default onboardingSlice.reducer;

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ENV } from '@infrastructure/config/env';
import { TransactionType } from '@domain/enums';

/** Wrapper genérico del backend (ResponseInterceptor) */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface TransactionItemDto {
  productId: string;
  quantity: number;
}

export interface PaymentMethodDto {
  type: string;
  token: string;
  customerEmail: string;
  acceptanceToken: string;
}

export interface CreateTransactionRequest {
  accountId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  description?: string;
  items: TransactionItemDto[];
  paymentMethod: PaymentMethodDto;
}

export interface TransactionResponseDto {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  description: string;
  status: string;
  items: TransactionItemDto[];
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export const transactionApi = createApi({
  reducerPath: 'transactionApi',
  baseQuery: fetchBaseQuery({ baseUrl: ENV.API_BASE_URL }),
  endpoints: (builder) => ({
    createTransaction: builder.mutation<TransactionResponseDto, CreateTransactionRequest>({
      query: (body) => ({
        url: '/transactions',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<TransactionResponseDto>) => response.data,
    }),
  }),
});

export const { useCreateTransactionMutation } = transactionApi;

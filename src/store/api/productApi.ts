import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ENV } from '@infrastructure/config/env';

/** Wrapper genérico del backend (ResponseInterceptor) */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface GetProductsParams {
  name?: string;
  lastEvaluatedKey?: string;
  limit?: number;
}

export interface ProductResponseDto {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  createdAt: string;
}

export interface PaginatedProductsResponse {
  items: ProductResponseDto[];
  lastEvaluatedKey?: string;
}

export const productApi = createApi({
  reducerPath: 'productApi',
  baseQuery: fetchBaseQuery({ baseUrl: ENV.API_BASE_URL }),
  tagTypes: ['Products'],
  endpoints: (builder) => ({
    getProducts: builder.query<PaginatedProductsResponse, GetProductsParams | void>({
      query: (params) => ({
        url: '/products',
        params: params
          ? {
              ...(params.name && { name: params.name }),
              ...(params.lastEvaluatedKey && { lastEvaluatedKey: params.lastEvaluatedKey }),
              limit: params.limit ?? 10,
            }
          : { limit: 10 },
      }),
      transformResponse: (response: ApiResponse<PaginatedProductsResponse>) => response.data,
      providesTags: ['Products'],
    }),
  }),
});

export const { useGetProductsQuery } = productApi;

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ENV } from '@infrastructure/config/env';

export interface TokenizeCardRequest {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

export interface WompiTokenResponse {
  status: string;
  data: {
    id: string;
    status: string;
  };
}

export interface AcceptanceData {
  acceptanceToken: string;
  permalink: string;
  type: string;
}

interface MerchantResponse {
  data: {
    presigned_acceptance: {
      acceptance_token: string;
      permalink: string;
      type: string;
    };
  };
}

export const wompiApi = createApi({
  reducerPath: 'wompiApi',
  baseQuery: fetchBaseQuery({ baseUrl: ENV.WOMPI_API_URL }),
  endpoints: (builder) => ({
    getAcceptanceToken: builder.query<AcceptanceData, void>({
      query: () => `/merchants/${ENV.WOMPI_PUBLIC_KEY}`,
      transformResponse: (response: MerchantResponse) => ({
        acceptanceToken: response.data.presigned_acceptance.acceptance_token,
        permalink: response.data.presigned_acceptance.permalink,
        type: response.data.presigned_acceptance.type,
      }),
    }),
    tokenizeCard: builder.mutation<string, TokenizeCardRequest>({
      query: (body) => ({
        url: '/tokens/cards',
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ENV.WOMPI_PUBLIC_KEY}`,
        },
        body: {
          number: body.number.replace(/\s/g, ''),
          cvc: body.cvc,
          exp_month: body.expMonth,
          exp_year: body.expYear,
          card_holder: body.cardHolder,
        },
      }),
      transformResponse: (response: any) => {
        if (!response || !response.data || !response.data.id) {
          throw new Error(response?.error?.messages || 'Invalid response from payment gateway');
        }
        return response.data.id;
      },
    }),
  }),
});

export const { useGetAcceptanceTokenQuery, useTokenizeCardMutation } = wompiApi;

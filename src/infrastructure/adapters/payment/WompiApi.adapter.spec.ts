import { WompiApiAdapter } from './WompiApi.adapter';
import { CardData } from '@domain/entities';

// Mock ENV
jest.mock('@infrastructure/config/env', () => ({
  ENV: {
    WOMPI_API_URL: 'https://sandbox.wompi.co/v1',
    WOMPI_PUBLIC_KEY: 'pub_test_123',
  }
}));

describe('WompiApiAdapter', () => {
  let adapter: WompiApiAdapter;
  let mockFetch: jest.Mock;

  beforeEach(() => {
    mockFetch = jest.fn();
    (globalThis as any).fetch = mockFetch;
    adapter = new WompiApiAdapter();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('getAcceptanceToken', () => {
    it('returns acceptance token data on successful request', async () => {
      const mockResponse = {
        data: {
          presigned_acceptance: {
            acceptance_token: 'acc-tok-wompi',
            permalink: 'https://wompi.co/terms',
            type: 'END_USER_AGREEMENT',
          }
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await adapter.getAcceptanceToken();

      expect(mockFetch).toHaveBeenCalledWith('https://sandbox.wompi.co/v1/merchants/pub_test_123');
      expect(result).toEqual({
        acceptanceToken: 'acc-tok-wompi',
        permalink: 'https://wompi.co/terms',
        type: 'END_USER_AGREEMENT',
      });
    });

    it('throws error when request fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
      });

      await expect(adapter.getAcceptanceToken()).rejects.toThrow('Failed to get acceptance token from Wompi');
    });
  });

  describe('tokenizeCard', () => {
    const cardData: CardData = {
      number: '4242 4242 4242 4242',
      cvc: '123',
      expMonth: '12',
      expYear: '30',
      cardHolder: 'John Doe',
      cardType: 'CREDIT',
    };

    it('tokenizes card successfully and strips spaces from card number', async () => {
      const mockResponse = {
        status: 'CREATED',
        data: {
          id: 'tok_card_999',
          status: 'ACTIVE',
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await adapter.tokenizeCard(cardData);

      expect(mockFetch).toHaveBeenCalledWith('https://sandbox.wompi.co/v1/tokens/cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer pub_test_123',
        },
        body: JSON.stringify({
          number: '4242424242424242',
          cvc: '123',
          exp_month: '12',
          exp_year: '30',
          card_holder: 'John Doe',
        }),
      });

      expect(result).toEqual({
        id: 'tok_card_999',
        status: 'ACTIVE',
      });
    });

    it('throws structured error message on tokenization failure', async () => {
      const mockErrorResponse = {
        error: {
          messages: ['number must be a valid card number', 'cvc must be 3 digits']
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => mockErrorResponse,
      });

      await expect(adapter.tokenizeCard(cardData)).rejects.toThrow(
        'number must be a valid card number, cvc must be 3 digits'
      );
    });

    it('throws fallback error message on tokenization failure with bad json response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => { throw new Error('Bad JSON'); },
      });

      await expect(adapter.tokenizeCard(cardData)).rejects.toThrow('Card tokenization failed');
    });
  });
});

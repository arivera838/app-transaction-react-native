import { TransactionApiAdapter } from './TransactionApi.adapter';
import { ApiClient } from './ApiClient';
import { TransactionType } from '@domain/enums';

describe('TransactionApiAdapter', () => {
  let mockApiClient: jest.Mocked<ApiClient>;
  let adapter: TransactionApiAdapter;

  beforeEach(() => {
    mockApiClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<ApiClient>;

    adapter = new TransactionApiAdapter(mockApiClient);
  });

  describe('createTransaction', () => {
    it('creates transaction successfully and returns transaction data', async () => {
      const mockParams = {
        accountId: 'acc-123',
        type: TransactionType.CREDIT,
        amount: 25000,
        currency: 'COP',
        description: 'Store Purchase',
        items: [
          { productId: 'prod-1', quantity: 2, price: 10000 }
        ],
        paymentMethod: {
          type: 'CARD',
          token: 'tok-123',
          customerEmail: 'customer@example.com',
          acceptanceToken: 'acc-tok-123',
        }
      };

      const mockApiResponse = {
        success: true,
        data: {
          id: 'tx-999',
          accountId: 'acc-123',
          type: TransactionType.CREDIT,
          amount: 25000,
          currency: 'COP',
          description: 'Store Purchase',
          status: 'COMPLETED',
          createdAt: '2026-07-12T20:00:00Z',
        },
        timestamp: '2026-07-12T20:00:00Z',
      };

      mockApiClient.post.mockResolvedValueOnce(mockApiResponse);

      const result = await adapter.createTransaction(mockParams);

      expect(mockApiClient.post).toHaveBeenCalledWith('/transactions', {
        accountId: 'acc-123',
        type: TransactionType.CREDIT,
        amount: 25000,
        currency: 'COP',
        description: 'Store Purchase',
        items: [
          { productId: 'prod-1', quantity: 2, price: 10000 }
        ],
        paymentMethod: {
          type: 'CARD',
          token: 'tok-123',
          customerEmail: 'customer@example.com',
          acceptanceToken: 'acc-tok-123',
        }
      });

      expect(result).toEqual(mockApiResponse.data);
    });
  });
});

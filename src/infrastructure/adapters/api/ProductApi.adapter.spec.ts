import { ProductApiAdapter } from './ProductApi.adapter';
import { ApiClient } from './ApiClient';

describe('ProductApiAdapter', () => {
  let mockApiClient: jest.Mocked<ApiClient>;
  let adapter: ProductApiAdapter;

  beforeEach(() => {
    mockApiClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<ApiClient>;

    adapter = new ProductApiAdapter(mockApiClient);
  });

  describe('getProducts', () => {
    it('fetches products with default options and maps response correctly', async () => {
      const mockApiResponse = {
        success: true,
        data: {
          items: [
            {
              id: 'prod-123',
              name: 'Product 123',
              price: 15000,
              stock: 5,
              category: 'Gamer',
              image: 'img-url',
              createdAt: '2026-07-12',
            }
          ],
          lastEvaluatedKey: 'key-123'
        },
        timestamp: '2026-07-12T20:20:00Z',
      };

      mockApiClient.get.mockResolvedValueOnce(mockApiResponse);

      const result = await adapter.getProducts();

      expect(mockApiClient.get).toHaveBeenCalledWith('/products', {
        params: {
          name: undefined,
          lastEvaluatedKey: undefined,
          limit: 10,
        }
      });

      expect(result).toEqual({
        items: [
          {
            id: 'prod-123',
            name: 'Product 123',
            price: 15000,
            stock: 5,
            category: 'Gamer',
            image: 'img-url',
            createdAt: '2026-07-12',
          }
        ],
        lastEvaluatedKey: 'key-123',
      });
    });

    it('passes custom parameters correctly', async () => {
      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: { items: [] },
        timestamp: '',
      });

      await adapter.getProducts({
        name: 'Keyboard',
        lastEvaluatedKey: 'key-abc',
        limit: 25,
      });

      expect(mockApiClient.get).toHaveBeenCalledWith('/products', {
        params: {
          name: 'Keyboard',
          lastEvaluatedKey: 'key-abc',
          limit: 25,
        }
      });
    });
  });
});

import { ApiClient } from './ApiClient';

describe('ApiClient', () => {
  const baseUrl = 'https://api.example.com';
  let client: ApiClient;
  let mockFetch: jest.Mock;

  beforeEach(() => {
    mockFetch = jest.fn();
    (globalThis as any).fetch = mockFetch;
    client = new ApiClient(baseUrl, { 'Authorization': 'Bearer token' });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('URL construction', () => {
    it('appends non-empty query parameters correctly', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: 'test' }),
      });

      await client.get('/test', {
        params: {
          key1: 'val1',
          key2: undefined,
          key3: '',
          key4: 123,
        },
      });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test?key1=val1&key4=123',
        expect.objectContaining({ method: 'GET' })
      );
    });
  });

  describe('HTTP methods', () => {
    it('sends GET requests successfully', async () => {
      const mockResponse = { success: true, data: { items: [1, 2] } };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.get('/items');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/items',
        expect.objectContaining({
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token',
          },
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it('sends POST requests with body successfully', async () => {
      const mockResponse = { success: true, data: { id: 'new-id' } };
      const body = { name: 'New Item' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.post('/items', body, {
        headers: { 'X-Custom-Header': 'custom-val' },
      });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/items',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token',
            'X-Custom-Header': 'custom-val',
          },
          body: JSON.stringify(body),
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it('sends PUT requests successfully', async () => {
      const mockResponse = { success: true, data: { status: 'updated' } };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.put('/items/123', { name: 'Updated' });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/items/123',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ name: 'Updated' }),
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it('sends DELETE requests successfully', async () => {
      const mockResponse = { success: true, data: null };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.delete('/items/123');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/items/123',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Error handling', () => {
    it('throws error when response.ok is false with single error message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({ success: false, message: 'Invalid field data' }),
      });

      await expect(client.get('/error')).rejects.toThrow('Invalid field data');
    });

    it('throws error when response.ok is false with array of error messages', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        statusText: 'Unprocessable Entity',
        json: async () => ({ success: false, message: ['Email is invalid', 'Password is too short'] }),
      });

      await expect(client.get('/error')).rejects.toThrow('Email is invalid, Password is too short');
    });

    it('throws fallback error when no message returned from API', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => null,
      });

      await expect(client.get('/error')).rejects.toThrow('HTTP 500: Internal Server Error');
    });
  });
});

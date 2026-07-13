import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { ProductList } from './ProductList';
import { useGetProductsQuery } from '@store/api/productApi';

jest.mock('@store/api/productApi', () => ({
  useGetProductsQuery: jest.fn(),
}));

jest.mock('@presentation/components/molecules/ProductCard', () => {
  const { Pressable, Text } = require('react-native');
  return {
    ProductCard: ({ product, quantity, onUpdateQuantity }: any) => (
      <Pressable
        testID={`product-card-${product.id}`}
        onPress={() => onUpdateQuantity(quantity + 1)}
      >
        <Text>{product.name}</Text>
        <Text>Qty: {quantity}</Text>
        <Text>Category: {product.category}</Text>
      </Pressable>
    ),
  };
});

describe('ProductList component', () => {
  const mockProducts = [
    {
      id: 'prod-1',
      name: 'Awesome T-Shirt',
      price: 45000,
      stock: 15,
      category: 'Clothes',
      image: 'https://example.com/tshirt.png',
      createdAt: '2026-07-01T00:00:00Z',
    },
    {
      id: 'prod-2',
      name: 'Sleek Cap',
      price: 25000,
      stock: 5,
      category: 'Accessories',
      image: 'https://example.com/cap.png',
      createdAt: '2026-07-02T00:00:00Z',
    },
  ];

  const mockOnUpdateQuantity = jest.fn();

  beforeEach(() => {
    mockOnUpdateQuantity.mockClear();
    (useGetProductsQuery as jest.Mock).mockClear();
  });

  it('renders loading state', async () => {
    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: true,
      data: undefined,
      error: undefined,
    });

    const { getByTestId } = await render(
      <ProductList cart={[]} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    expect(getByTestId('loading-indicator')).toBeTruthy();
  });

  it('renders error state', async () => {
    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: false,
      data: undefined,
      error: { message: 'Failed to fetch' },
    });

    const { getByText } = await render(
      <ProductList cart={[]} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    expect(getByText('Failed to load products. Please try again.')).toBeTruthy();
  });

  it('renders categories and products list when data is available', async () => {
    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { items: mockProducts },
      error: undefined,
    });

    const { getByText, getByTestId } = await render(
      <ProductList cart={[]} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    // Category pills should be rendered: All, Clothes, Accessories
    expect(getByText('All')).toBeTruthy();
    expect(getByText('Clothes')).toBeTruthy();
    expect(getByText('Accessories')).toBeTruthy();

    // Product cards should be rendered
    expect(getByTestId('product-card-prod-1')).toBeTruthy();
    expect(getByTestId('product-card-prod-2')).toBeTruthy();
  });

  it('filters product list when category is selected', async () => {
    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { items: mockProducts },
      error: undefined,
    });

    const { getByText, queryByTestId, getByTestId } = await render(
      <ProductList cart={[]} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    const clothesPill = getByText('Clothes');

    await act(async () => {
      fireEvent.press(clothesPill);
    });

    // Should only render prod-1 (Clothes category)
    expect(getByTestId('product-card-prod-1')).toBeTruthy();
    expect(queryByTestId('product-card-prod-2')).toBeNull();
  });

  it('calculates correct quantity based on cart state', async () => {
    const mockCart = [
      { product: mockProducts[0], quantity: 3 },
    ];

    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { items: mockProducts },
      error: undefined,
    });

    const { getByText } = await render(
      <ProductList cart={mockCart} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    // Qty for prod-1 should be 3, prod-2 should be 0
    expect(getByText('Qty: 3')).toBeTruthy();
    expect(getByText('Qty: 0')).toBeTruthy();
  });

  it('triggers onUpdateQuantity when button pressed', async () => {
    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { items: mockProducts },
      error: undefined,
    });

    const { getByTestId } = await render(
      <ProductList cart={[]} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    const prod1Card = getByTestId('product-card-prod-1');

    await act(async () => {
      fireEvent.press(prod1Card);
    });

    expect(mockOnUpdateQuantity).toHaveBeenCalledWith(mockProducts[0], 1);
  });

  it('renders list empty component', async () => {
    (useGetProductsQuery as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { items: [] },
      error: undefined,
    });

    const { getByText } = await render(
      <ProductList cart={[]} onUpdateQuantity={mockOnUpdateQuantity} />
    );

    expect(getByText('No products available at the moment.')).toBeTruthy();
  });
});

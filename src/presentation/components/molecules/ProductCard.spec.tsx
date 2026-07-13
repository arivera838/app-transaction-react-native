import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { ProductCard } from './ProductCard';

jest.mock('expo-image', () => {
  const { Image } = require('react-native');
  return { Image };
});

jest.mock('react-native-gesture-handler', () => {
  const { Pressable, View } = require('react-native');
  return {
    TouchableOpacity: Pressable,
    GestureHandlerRootView: View,
  };
});

describe('ProductCard component', () => {
  const mockProduct = {
    id: 'prod-1',
    name: 'Awesome T-Shirt',
    price: 45000,
    stock: 15,
    category: 'Clothes',
    image: 'https://example.com/tshirt.png',
    createdAt: '2026-07-01T00:00:00Z',
  };

  const mockOnUpdateQuantity = jest.fn();

  beforeEach(() => {
    mockOnUpdateQuantity.mockClear();
  });

  it('renders product details correctly', async () => {
    const { getByText } = await render(
      <ProductCard
        product={mockProduct}
        quantity={0}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    expect(getByText('Awesome T-Shirt')).toBeTruthy();
    expect(getByText('Clothes')).toBeTruthy();
    expect(getByText('15 in stock')).toBeTruthy();
    expect(getByText(/45,000/)).toBeTruthy();
  });

  it('triggers onUpdateQuantity(1) when pressed and quantity is 0', async () => {
    const { getByText } = await render(
      <ProductCard
        product={mockProduct}
        quantity={0}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    const card = getByText('Awesome T-Shirt');
    await act(async () => {
      fireEvent.press(card);
    });

    expect(mockOnUpdateQuantity).toHaveBeenCalledWith(1);
  });

  it('renders quantity control buttons when quantity > 0', async () => {
    const { getByText } = await render(
      <ProductCard
        product={mockProduct}
        quantity={2}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    expect(getByText('2')).toBeTruthy();
    expect(getByText('+')).toBeTruthy();
    expect(getByText('-')).toBeTruthy();
  });

  it('triggers onUpdateQuantity with incremented/decremented value when buttons are pressed', async () => {
    const { getByText } = await render(
      <ProductCard
        product={mockProduct}
        quantity={2}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    const plusBtn = getByText('+');
    const minusBtn = getByText('-');

    await act(async () => {
      fireEvent.press(plusBtn);
    });
    expect(mockOnUpdateQuantity).toHaveBeenCalledWith(3);

    await act(async () => {
      fireEvent.press(minusBtn);
    });
    expect(mockOnUpdateQuantity).toHaveBeenCalledWith(1);
  });

  it('disables increment button when quantity reaches stock limit', async () => {
    const { getByText } = await render(
      <ProductCard
        product={mockProduct}
        quantity={15}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    const plusBtn = getByText('+');
    await act(async () => {
      fireEvent.press(plusBtn);
    });

    expect(mockOnUpdateQuantity).not.toHaveBeenCalled();
  });

  it('renders correctly when product is out of stock', async () => {
    const outOfStockProduct = { ...mockProduct, stock: 0 };
    const { getByText } = await render(
      <ProductCard
        product={outOfStockProduct}
        quantity={0}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    expect(getByText('Out of stock')).toBeTruthy();

    const card = getByText('Awesome T-Shirt');
    await act(async () => {
      fireEvent.press(card);
    });
    expect(mockOnUpdateQuantity).not.toHaveBeenCalled();
  });

  it('renders warning badge when stock is low (<= 10)', async () => {
    const lowStockProduct = { ...mockProduct, stock: 5 };
    const { getByText } = await render(
      <ProductCard
        product={lowStockProduct}
        quantity={0}
        onUpdateQuantity={mockOnUpdateQuantity}
      />
    );

    expect(getByText('5 in stock')).toBeTruthy();
  });
});

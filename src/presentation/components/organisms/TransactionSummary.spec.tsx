import React from 'react';
import { render } from '@testing-library/react-native';
import { TransactionSummary } from './TransactionSummary';

describe('TransactionSummary component', () => {
  const mockCart = [
    {
      product: {
        id: 'prod-1',
        name: 'Awesome T-Shirt',
        price: 45000,
        stock: 15,
        category: 'Clothes',
        image: 'https://example.com/tshirt.png',
        createdAt: '2026-07-01T00:00:00Z',
      },
      quantity: 2,
    },
    {
      product: {
        id: 'prod-2',
        name: 'Sleek Cap',
        price: 25000,
        stock: 5,
        category: 'Accessories',
        image: 'https://example.com/cap.png',
        createdAt: '2026-07-02T00:00:00Z',
      },
      quantity: 1,
    },
  ];

  it('renders order summary and correct totals', async () => {
    const { getByText } = await render(<TransactionSummary cart={mockCart} />);

    expect(getByText('Order Summary')).toBeTruthy();
    
    // Check item rows
    expect(getByText('Awesome T-Shirt (x2)')).toBeTruthy();
    expect(getByText('$90,000')).toBeTruthy();
    
    expect(getByText('Sleek Cap (x1)')).toBeTruthy();
    expect(getByText('$25,000')).toBeTruthy();
    
    // Check total: (45000 * 2) + 25000 = 115000
    expect(getByText('Total')).toBeTruthy();
    expect(getByText(/115,000/)).toBeTruthy();
  });
});

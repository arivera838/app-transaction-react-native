import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { CreditCardForm } from './CreditCardForm';
import { Animated } from 'react-native';

jest.useFakeTimers();

jest.spyOn(Animated, 'timing').mockImplementation(() => ({
  start: jest.fn(),
  stop: jest.fn(),
  reset: jest.fn(),
} as any));

jest.mock('@expo/vector-icons', () => ({
  FontAwesome: 'FontAwesome',
}));

describe('CreditCardForm component', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it('renders all form fields correctly', async () => {
    const { getByText } = await render(
      <CreditCardForm onSubmit={mockOnSubmit} />
    );

    expect(getByText('Payment Details')).toBeTruthy();
    expect(getByText('Card Type')).toBeTruthy();
    expect(getByText('Credit')).toBeTruthy();
    expect(getByText('Debit')).toBeTruthy();
  });

  it('toggles Card Type', async () => {
    const { getByTestId } = await render(
      <CreditCardForm onSubmit={mockOnSubmit} />
    );

    const debitButton = getByTestId('debit-button');
    const creditButton = getByTestId('credit-button');

    await act(async () => {
      fireEvent.press(debitButton);
    });

    await act(async () => {
      fireEvent.press(creditButton);
    });
  });

  it('shows validation errors when fields are empty and submitted', async () => {
    const { getByText, getAllByText } = await render(
      <CreditCardForm onSubmit={mockOnSubmit} />
    );

    const payButton = getByText('Pay Now');
    await act(async () => {
      fireEvent.press(payButton);
    });

    await waitFor(() => {
      expect(getByText('Card number must be at least 15 digits')).toBeTruthy();
      expect(getByText('Name is too short')).toBeTruthy();
      expect(getAllByText('Must be 2 digits').length).toBe(2); // MM and YY
      expect(getByText('CVC must be 3 or 4 digits')).toBeTruthy();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    const { getByTestId } = await render(
      <CreditCardForm onSubmit={mockOnSubmit} />
    );

    const numberInput = getByTestId('card-number-input');
    const holderInput = getByTestId('card-holder-input');
    const monthInput = getByTestId('exp-month-input');
    const yearInput = getByTestId('exp-year-input');
    const cvcInput = getByTestId('cvc-input');
    const payButton = getByTestId('pay-button');

    await act(async () => {
      fireEvent.changeText(numberInput, '4242 4242 4242 4242');
      fireEvent.changeText(holderInput, 'John Doe');
      fireEvent.changeText(monthInput, '12');
      fireEvent.changeText(yearInput, '29');
      fireEvent.changeText(cvcInput, '123');
    });

    await act(async () => {
      fireEvent.press(payButton);
    });

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          number: '4242424242424242',
          cardHolder: 'John Doe',
          expMonth: '12',
          expYear: '29',
          cvc: '123',
          cardType: 'CREDIT',
        })
      );
    });
  });

  it('disables interactions when isProcessing is true', async () => {
    const { getByTestId } = await render(
      <CreditCardForm onSubmit={mockOnSubmit} isProcessing={true} />
    );

    const numberInput = getByTestId('card-number-input');
    const debitButton = getByTestId('debit-button');

    expect(numberInput.props.editable).toBe(false);
    
    // Pressing debit should not toggle cardType because it checks isProcessing
    await act(async () => {
      fireEvent.press(debitButton);
    });
    
    // Form submission button should show loading title or state
    // Button is disabled inside components/atoms/Button.tsx when loading or disabled
  });
});

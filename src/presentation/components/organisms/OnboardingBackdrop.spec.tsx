import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { OnboardingBackdrop } from './OnboardingBackdrop';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { SecureStorage } from '@infrastructure/storage/secure-storage';
import { useTokenizeCardMutation, useGetAcceptanceTokenQuery } from '@store/api/wompiApi';
import { useCreateTransactionMutation } from '@store/api/transactionApi';
import { Alert } from 'react-native';

jest.mock('react-native-gesture-handler', () => {
  const { View } = require('react-native');
  return {
    GestureHandlerRootView: View,
  };
});

const mockDispatch = jest.fn();
let mockState: any = {
  onboarding: {
    currentStep: 1,
    cart: [
      {
        product: { id: 'prod-1', name: 'Product 1', price: 10000, stock: 10, category: 'Cat', image: '', createdAt: '' },
        quantity: 2,
      }
    ],
    customerInfo: null,
    accountId: 'acc-123',
    isProcessing: false,
    transactionResult: null,
    error: null,
  }
};

jest.mock('@store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: any) => selector(mockState),
}));

jest.mock('@infrastructure/storage/secure-storage', () => ({
  SecureStorage: {
    save: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockTokenizeCard = jest.fn();
const mockRefetchAcceptance = jest.fn();
const mockCreateTransaction = jest.fn();

jest.mock('@store/api/wompiApi', () => ({
  useTokenizeCardMutation: () => [
    mockTokenizeCard,
    { isLoading: false }
  ],
  useGetAcceptanceTokenQuery: () => ({
    data: { acceptanceToken: 'wompi-acc-tok', permalink: 'https://wompi.co/term' },
    refetch: mockRefetchAcceptance,
  }),
}));

jest.mock('@store/api/transactionApi', () => ({
  useCreateTransactionMutation: () => [
    mockCreateTransaction,
    { isLoading: false }
  ],
}));

jest.mock('@gorhom/bottom-sheet', () => {
  const { View } = require('react-native');
  const React = require('react');
  
  const BottomSheetMock = React.forwardRef(({ children, onClose }: any, ref: any) => {
    React.useImperativeHandle(ref, () => ({
      snapToIndex: jest.fn(),
    }));
    return <View testID="bottom-sheet">{children}</View>;
  });

  return {
    __esModule: true,
    default: BottomSheetMock,
    BottomSheetScrollView: ({ children }: any) => <View testID="bottom-sheet-scrollview">{children}</View>,
    BottomSheetView: ({ children }: any) => <View testID="bottom-sheet-view">{children}</View>,
    BottomSheetBackdrop: () => null,
  };
});

jest.mock('@presentation/components/organisms/CustomerForm', () => {
  const { Pressable, Text } = require('react-native');
  return {
    CustomerForm: ({ onSubmit }: any) => (
      <Pressable testID="mock-customer-form" onPress={() => onSubmit({ fullName: 'John Doe', email: 'john@example.com' })}>
        <Text>Customer Form</Text>
      </Pressable>
    )
  };
});

jest.mock('@presentation/components/molecules/CreditCardForm', () => {
  const { Pressable, Text } = require('react-native');
  return {
    CreditCardForm: ({ onSubmit }: any) => (
      <Pressable testID="mock-credit-card-form" onPress={() => onSubmit({
        number: '4242424242424242',
        cardHolder: 'John Doe',
        expMonth: '12',
        expYear: '29',
        cvc: '123',
        cardType: 'CREDIT',
      })}>
        <Text>Credit Card Form</Text>
      </Pressable>
    )
  };
});

jest.mock('@presentation/components/organisms/TransactionSummary', () => {
  const { View, Text } = require('react-native');
  return {
    TransactionSummary: () => <View testID="mock-summary"><Text>Summary</Text></View>
  };
});

describe('OnboardingBackdrop component', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.restoreAllMocks();
    mockDispatch.mockClear();
    mockTokenizeCard.mockClear();
    mockRefetchAcceptance.mockClear();
    mockCreateTransaction.mockClear();
    mockOnClose.mockClear();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    // Reset initial mock state
    mockState = {
      onboarding: {
        currentStep: 1,
        cart: [
          {
            product: { id: 'prod-1', name: 'Product 1', price: 10000, stock: 10, category: 'Cat', image: '', createdAt: '' },
            quantity: 2,
          }
        ],
        customerInfo: null,
        accountId: 'acc-123',
        isProcessing: false,
        transactionResult: null,
        error: null,
      }
    };
  });

  it('renders CustomerForm at step 1', async () => {
    const { getByTestId, queryByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    expect(getByTestId('mock-customer-form')).toBeTruthy();
    expect(queryByTestId('mock-credit-card-form')).toBeNull();
  });

  it('saves customer info and moves to step 2 on customer submit', async () => {
    const { getByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    const form = getByTestId('mock-customer-form');
    await act(async () => {
      fireEvent.press(form);
    });

    expect(SecureStorage.save).toHaveBeenCalledWith('customer_info', {
      fullName: 'John Doe',
      email: 'john@example.com',
    });
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'onboarding/setCustomerInfo' })
    );
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'onboarding/setCurrentStep', payload: 2 })
    );
  });

  it('renders CreditCardForm and TransactionSummary at step 2', async () => {
    mockState.onboarding.currentStep = 2;
    mockState.onboarding.customerInfo = { fullName: 'John Doe', email: 'john@example.com' };

    const { getByTestId, queryByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    expect(getByTestId('mock-credit-card-form')).toBeTruthy();
    expect(getByTestId('mock-summary')).toBeTruthy();
    expect(queryByTestId('mock-customer-form')).toBeNull();
  });

  it('processes payment on card submit successfully', async () => {
    mockState.onboarding.currentStep = 2;
    mockState.onboarding.customerInfo = { fullName: 'John Doe', email: 'john@example.com' };

    const mockUnwrapTokenize = jest.fn().mockResolvedValue('wompi-token-123');
    mockTokenizeCard.mockReturnValue({ unwrap: mockUnwrapTokenize });

    const mockUnwrapTransaction = jest.fn().mockResolvedValue({ id: 'tx-123', status: 'COMPLETED' });
    mockCreateTransaction.mockReturnValue({ unwrap: mockUnwrapTransaction });

    const { getByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    const form = getByTestId('mock-credit-card-form');
    await act(async () => {
      fireEvent.press(form);
    });

    expect(SecureStorage.save).toHaveBeenCalledWith('card_data', expect.any(Object));
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'onboarding/setProcessing', payload: true })
    );

    await waitFor(() => {
      expect(mockTokenizeCard).toHaveBeenCalledWith(
        expect.objectContaining({ number: '4242424242424242' })
      );
      expect(mockCreateTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 20000, // 10000 * 2
          paymentMethod: expect.objectContaining({
            token: 'wompi-token-123',
            customerEmail: 'john@example.com',
          })
        })
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'onboarding/setTransactionResult' })
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'onboarding/setCurrentStep', payload: 3 })
      );
    });
  });

  it('renders success screen at step 3', async () => {
    mockState.onboarding.currentStep = 3;
    mockState.onboarding.transactionResult = { id: 'tx-123', status: 'COMPLETED' };

    const { getByText } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    expect(getByText('Payment Successful!')).toBeTruthy();
    expect(getByText('Transaction ID')).toBeTruthy();
    expect(getByText('tx-123')).toBeTruthy();

    const finishBtn = getByText('Finish');
    await act(async () => {
      fireEvent.press(finishBtn);
    });

    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'onboarding/resetOnboarding' })
    );
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('loads saved customer and card data from SecureStorage on visible=true', async () => {
    (SecureStorage.get as jest.Mock).mockImplementation((key) => {
      if (key === 'customer_info') return Promise.resolve({ fullName: 'Saved Name', email: 'saved@example.com' });
      if (key === 'card_data') return Promise.resolve({ number: '4242424242424242', cardHolder: 'Saved Holder' });
      return Promise.resolve(null);
    });

    await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    await waitFor(() => {
      expect(SecureStorage.get).toHaveBeenCalledWith('customer_info');
      expect(SecureStorage.get).toHaveBeenCalledWith('card_data');
      expect(mockDispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'onboarding/setCustomerInfo',
          payload: { fullName: 'Saved Name', email: 'saved@example.com' }
        })
      );
    });
  });

  it('shows Alert and returns early if cart is empty', async () => {
    mockState.onboarding.currentStep = 2;
    mockState.onboarding.customerInfo = { fullName: 'John Doe', email: 'john@example.com' };
    mockState.onboarding.cart = []; // Empty cart

    const { getByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    const form = getByTestId('mock-credit-card-form');
    await act(async () => {
      fireEvent.press(form);
    });

    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Missing cart items or customer information.');
    expect(mockTokenizeCard).not.toHaveBeenCalled();
  });

  it('shows Alert and returns early if acceptance token is missing', async () => {
    mockState.onboarding.currentStep = 2;
    mockState.onboarding.customerInfo = { fullName: 'John Doe', email: 'john@example.com' };
    
    // Stub query response to return null acceptanceData
    jest.spyOn(require('@store/api/wompiApi'), 'useGetAcceptanceTokenQuery').mockReturnValue({
      data: null,
      refetch: mockRefetchAcceptance,
    });

    const { getByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    const form = getByTestId('mock-credit-card-form');
    await act(async () => {
      fireEvent.press(form);
    });

    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to get acceptance token. Please try again.');
    expect(mockTokenizeCard).not.toHaveBeenCalled();
  });

  it('handles payment flow errors gracefully', async () => {
    mockState.onboarding.currentStep = 2;
    mockState.onboarding.customerInfo = { fullName: 'John Doe', email: 'john@example.com' };

    const mockUnwrapTokenize = jest.fn().mockRejectedValue({
      data: {
        error: {
          messages: {
            number: ['Card number invalid'],
          }
        }
      }
    });
    mockTokenizeCard.mockReturnValue({ unwrap: mockUnwrapTokenize });

    const { getByTestId } = await render(
      <OnboardingBackdrop visible={true} onClose={mockOnClose} />
    );

    const form = getByTestId('mock-credit-card-form');
    await act(async () => {
      fireEvent.press(form);
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Payment Failed', 'Card number invalid');
      expect(mockDispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'onboarding/setProcessing', payload: false })
      );
    });
  });
});

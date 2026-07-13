import reducer, {
  setCurrentStep,
  nextStep,
  prevStep,
  setCustomerInfo,
  updateCartItem,
  setPaymentToken,
  setAcceptanceData,
  setTransactionResult,
  setProcessing,
  setError,
  resetOnboarding,
} from './onboarding.slice';
import type { Product } from '@domain/entities';

describe('onboarding slice', () => {
  const initialState = reducer(undefined, { type: 'unknown' });

  it('should return the initial state', () => {
    expect(initialState.currentStep).toEqual(0);
    expect(initialState.cart).toEqual([]);
    expect(initialState.customerInfo).toBeNull();
    expect(initialState.accountId).toBeDefined();
  });

  it('should handle setCurrentStep', () => {
    const actual = reducer(initialState, setCurrentStep(2));
    expect(actual.currentStep).toEqual(2);
  });

  it('should handle nextStep', () => {
    let actual = reducer(initialState, nextStep());
    expect(actual.currentStep).toEqual(1);
    
    actual = reducer(actual, nextStep());
    actual = reducer(actual, nextStep());
    actual = reducer(actual, nextStep());
    expect(actual.currentStep).toEqual(3); // Should not go beyond 3
  });

  it('should handle prevStep', () => {
    let state = reducer(initialState, setCurrentStep(2));
    let actual = reducer(state, prevStep());
    expect(actual.currentStep).toEqual(1);

    actual = reducer(actual, prevStep());
    actual = reducer(actual, prevStep());
    expect(actual.currentStep).toEqual(0); // Should not go below 0
  });

  it('should handle setCustomerInfo', () => {
    const customerInfo = { email: 'test@test.com', fullName: 'Test User' };
    const actual = reducer(initialState, setCustomerInfo(customerInfo));
    expect(actual.customerInfo).toEqual(customerInfo);
  });

  it('should handle updateCartItem (add item)', () => {
    const product = { id: '1', name: 'Product 1', price: 100 } as Product;
    const actual = reducer(initialState, updateCartItem({ product, quantity: 2 }));
    expect(actual.cart).toHaveLength(1);
    expect(actual.cart[0].product.id).toEqual('1');
    expect(actual.cart[0].quantity).toEqual(2);
  });

  it('should handle updateCartItem (update quantity)', () => {
    const product = { id: '1', name: 'Product 1', price: 100 } as Product;
    let state = reducer(initialState, updateCartItem({ product, quantity: 1 }));
    
    state = reducer(state, updateCartItem({ product, quantity: 5 }));
    expect(state.cart[0].quantity).toEqual(5);
  });

  it('should handle updateCartItem (remove item)', () => {
    const product = { id: '1', name: 'Product 1', price: 100 } as Product;
    let state = reducer(initialState, updateCartItem({ product, quantity: 1 }));
    
    state = reducer(state, updateCartItem({ product, quantity: 0 }));
    expect(state.cart).toHaveLength(0);
  });

  it('should handle setPaymentToken', () => {
    const actual = reducer(initialState, setPaymentToken('token_123'));
    expect(actual.paymentToken).toEqual('token_123');
  });

  it('should handle setAcceptanceData', () => {
    const actual = reducer(initialState, setAcceptanceData({ token: 'acc_token', permalink: 'link' }));
    expect(actual.acceptanceToken).toEqual('acc_token');
    expect(actual.acceptancePermalink).toEqual('link');
  });

  it('should handle setTransactionResult', () => {
    const mockResult = { data: { id: 'tx_123', status: 'APPROVED' }, success: true, timestamp: '' } as any;
    const actual = reducer(initialState, setTransactionResult(mockResult));
    expect(actual.transactionResult).toEqual(mockResult);
    expect(actual.isProcessing).toEqual(false);
  });

  it('should handle setProcessing', () => {
    let state = reducer(initialState, setError('Some error'));
    let actual = reducer(state, setProcessing(true));
    expect(actual.isProcessing).toEqual(true);
    expect(actual.error).toBeNull(); // Should clear error
  });

  it('should handle setError', () => {
    const actual = reducer(initialState, setError('New error'));
    expect(actual.error).toEqual('New error');
    expect(actual.isProcessing).toEqual(false);
  });

  it('should handle resetOnboarding', () => {
    let state = reducer(initialState, setCurrentStep(2));
    state = reducer(state, setPaymentToken('token'));
    
    const actual = reducer(state, resetOnboarding());
    expect(actual.currentStep).toEqual(0);
    expect(actual.paymentToken).toBeNull();
    expect(actual.accountId).not.toEqual(initialState.accountId); // Should generate new ID
  });
});

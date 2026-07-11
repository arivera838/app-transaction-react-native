import { useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { 
  setCurrentStep, 
  setPaymentToken, 
  setAcceptanceData,
  setProcessing,
  setError,
  setTransactionResult
} from '@store/slices/onboarding.slice';
import { TransactionSummary, CreditCardForm } from '@presentation/components';
import { useTokenizeCardMutation, useGetAcceptanceTokenQuery } from '@store/api/wompiApi';
import { useCreateTransactionMutation } from '@store/api/transactionApi';
import { colors, spacing } from '@presentation/theme';
import type { CardData } from '@domain/entities';
import { TransactionType } from '@domain/enums';

export default function PaymentScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { 
    selectedProduct, 
    quantity, 
    customerInfo,
    accountId,
    isProcessing,
  } = useAppSelector((state) => state.onboarding);

  const [tokenizeCard] = useTokenizeCardMutation();
  const { data: acceptanceData, refetch: refetchAcceptance } = useGetAcceptanceTokenQuery();
  const [createTransaction] = useCreateTransactionMutation();

  useEffect(() => {
    dispatch(setCurrentStep(2));
    // Refetch acceptance token when reaching this screen to ensure it's fresh
    refetchAcceptance();
  }, [dispatch, refetchAcceptance]);

  const handlePayment = async (cardData: CardData) => {
    if (!selectedProduct || !customerInfo) {
      Alert.alert('Error', 'Missing product or customer information.');
      return;
    }

    if (!acceptanceData) {
      Alert.alert('Error', 'Failed to get acceptance token. Please try again.');
      return;
    }

    try {
      dispatch(setProcessing(true));

      // 1. Tokenize Card with Wompi
      const paymentToken = await tokenizeCard({
        number: cardData.number,
        cvc: cardData.cvc,
        expMonth: cardData.expMonth,
        expYear: cardData.expYear,
        cardHolder: cardData.cardHolder,
      }).unwrap();

      // Save tokens to Redux (which secureStorageMiddleware will encrypt and save)
      dispatch(setPaymentToken(paymentToken));
      dispatch(setAcceptanceData({ 
        token: acceptanceData.acceptanceToken, 
        permalink: acceptanceData.permalink 
      }));

      // 2. Create Transaction via Backend
      const result = await createTransaction({
        accountId,
        type: TransactionType.DEBIT,
        amount: selectedProduct.price * quantity,
        currency: 'COP', // Set default currency
        items: [
          {
            productId: selectedProduct.id,
            quantity: quantity,
          }
        ],
        paymentMethod: {
          type: 'CARD',
          token: paymentToken,
          customerEmail: customerInfo.email,
          acceptanceToken: acceptanceData.acceptanceToken,
        }
      }).unwrap();

      // 3. Save result and navigate to confirmation
      dispatch(setTransactionResult(result));
      router.push('/(onboarding)/confirmation');

    } catch (error: any) {
      console.error('Payment Error:', error);
      dispatch(setError(error.message || 'Payment failed'));
      Alert.alert('Payment Failed', error.message || 'An error occurred during payment.');
    }
  };

  if (!selectedProduct) return null;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TransactionSummary product={selectedProduct} quantity={quantity} />
        
        <CreditCardForm 
          onSubmit={handlePayment} 
          isProcessing={isProcessing} 
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[950],
  },
  scroll: {
    padding: spacing.lg,
  },
});

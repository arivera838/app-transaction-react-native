import React, { useEffect, useRef, useMemo, useCallback, useState } from 'react';
import { View, Modal, StyleSheet, Platform, Alert, Text, KeyboardAvoidingView } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetScrollView, BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import {
  setCurrentStep,
  setCustomerInfo,
  setPaymentToken,
  setAcceptanceData,
  setProcessing,
  setError,
  setTransactionResult,
  resetOnboarding,
  CustomerInfo
} from '@store/slices/onboarding.slice';
import { OnboardingTemplate } from '@presentation/components/templates/OnboardingTemplate';
import { CustomerForm } from '@presentation/components/organisms/CustomerForm';
import { CreditCardForm } from '@presentation/components/molecules/CreditCardForm';
import { TransactionSummary } from '@presentation/components/organisms/TransactionSummary';
import { Button } from '@presentation/components/atoms/Button';
import { Badge } from '@presentation/components/atoms/Badge';
import { useTokenizeCardMutation, useGetAcceptanceTokenQuery } from '@store/api/wompiApi';
import { useCreateTransactionMutation } from '@store/api/transactionApi';
import { productApi } from '@store/api/productApi';
import type { CardData } from '@domain/entities';
import { TransactionType, TransactionStatus } from '@domain/enums';
import { SecureStorage } from '@infrastructure/storage/secure-storage';

interface OnboardingBackdropProps {
  visible: boolean;
  onClose: () => void;
}

export function OnboardingBackdrop({ visible, onClose }: OnboardingBackdropProps) {
  const dispatch = useAppDispatch();
  const { currentStep, cart, customerInfo, accountId, isProcessing, transactionResult, error } = useAppSelector(state => state.onboarding);

  const [tokenizeCard] = useTokenizeCardMutation();
  const { data: acceptanceData, refetch: refetchAcceptance } = useGetAcceptanceTokenQuery();
  const [createTransaction] = useCreateTransactionMutation();

  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['40%', '70%', '90%'], []);
  const [savedCardData, setSavedCardData] = useState<CardData | null>(null);

  useEffect(() => {
    if (visible && currentStep === 1) {
      refetchAcceptance();
    }
  }, [visible, currentStep, refetchAcceptance]);

  useEffect(() => {
    async function loadSavedData() {
      if (visible) {
        const savedCustomer = await SecureStorage.get<CustomerInfo>('customer_info');
        if (savedCustomer && !customerInfo) {
          dispatch(setCustomerInfo(savedCustomer));
        }

        const savedCard = await SecureStorage.get<CardData>('card_data');
        if (savedCard) {
          setSavedCardData(savedCard);
        }
      }
    }
    loadSavedData();
  }, [visible]);

  const handleCustomerSubmit = async (data: CustomerInfo) => {
    await SecureStorage.save('customer_info', data);
    dispatch(setCustomerInfo(data));
    dispatch(setCurrentStep(2));
    // Auto snap to 90% when moving to credit card form for more space
    bottomSheetRef.current?.snapToIndex(2);
  };

  const handlePaymentSubmit = async (cardData: CardData) => {
    console.log("🚀 ~ handlePaymentSubmit ~ cardData:", cardData)
    if (cart.length === 0 || !customerInfo) {
      Alert.alert('Error', 'Missing cart items or customer information.');
      return;
    }
    if (!acceptanceData) {
      Alert.alert('Error', 'Failed to get acceptance token. Please try again.');
      return;
    }
    try {
      await SecureStorage.save('card_data', { ...cardData, cvc: '' });
      dispatch(setProcessing(true));
      const paymentToken = await tokenizeCard({
        number: cardData.number,
        cvc: cardData.cvc,
        expMonth: cardData.expMonth,
        expYear: cardData.expYear,
        cardHolder: cardData.cardHolder,
      }).unwrap();

      dispatch(setPaymentToken(paymentToken));
      dispatch(setAcceptanceData({ token: acceptanceData.acceptanceToken, permalink: acceptanceData.permalink }));

      const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

      const result = await createTransaction({
        accountId,
        type: TransactionType[cardData.cardType],
        amount: totalAmount,
        currency: 'COP',
        items: cart.map(item => ({ productId: item.product.id, quantity: item.quantity })),
        paymentMethod: {
          type: 'CARD',
          token: paymentToken,
          customerEmail: customerInfo.email,
          acceptanceToken: acceptanceData.acceptanceToken,
        }
      }).unwrap();

      dispatch(setTransactionResult(result));
      dispatch(setCurrentStep(3));
      // Snap to 70% for the success screen
      bottomSheetRef.current?.snapToIndex(1);
    } catch (err: any) {
      console.error('Payment Error:', err);
      let errorMessage = 'An error occurred during payment.';

      if (err?.data?.error?.messages) {
        // Wompi validation errors
        const msgs = err.data.error.messages;
        if (typeof msgs === 'object' && !Array.isArray(msgs)) {
          errorMessage = Object.values(msgs).flat().join('\n');
        } else if (Array.isArray(msgs)) {
          errorMessage = msgs.join('\n');
        }
      } else if (err?.error) {
        errorMessage = typeof err.error === 'string' ? err.error : err.error.message || errorMessage;
      } else if (err?.message) {
        errorMessage = err.message;
      }

      Alert.alert('Payment Failed', errorMessage);
      dispatch(setProcessing(false));
    }
  };

  const handleFinish = () => {
    if (transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING) {
      dispatch(productApi.util.invalidateTags(['Products']));
    }
    dispatch(resetOnboarding());
    onClose();
  };

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior={currentStep === 3 || isProcessing ? "none" : "close"}
      />
    ),
    [currentStep, isProcessing]
  );

  if (!visible) return null;

  const isPreventClose = currentStep === 3 || isProcessing;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={currentStep === 3 ? handleFinish : onClose}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <GestureHandlerRootView style={styles.container}>
        <BottomSheet
          ref={bottomSheetRef}
          index={1} // Start at 70%
          snapPoints={snapPoints}
          enablePanDownToClose={!isPreventClose}
          onClose={onClose}
          backdropComponent={renderBackdrop}
          backgroundStyle={styles.bottomSheetBackground}
          handleIndicatorStyle={styles.bottomSheetIndicator}
          keyboardBehavior="extend"
          keyboardBlurBehavior="restore"
        >
          <View className="flex-1">
            <OnboardingTemplate currentStep={currentStep}>
              {currentStep === 1 && (
                <BottomSheetScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
                  <CustomerForm initialData={customerInfo || undefined} onSubmit={handleCustomerSubmit} />
                </BottomSheetScrollView>
              )}

              {currentStep === 2 && (
                <BottomSheetScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
                  <TransactionSummary cart={cart} />
                  <CreditCardForm onSubmit={handlePaymentSubmit} isProcessing={isProcessing} initialData={savedCardData} />
                </BottomSheetScrollView>
              )}

              {currentStep === 3 && (
                <BottomSheetView style={styles.resultContainer}>
                  {(!transactionResult && !error) ? (
                    <Text className="text-base text-neutral-400 text-center mb-8">Loading...</Text>
                  ) : (
                    <>
                      <View className={`w-20 h-20 rounded-[40px] justify-center items-center mb-5 ${transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING ? 'bg-accent-500' : 'bg-danger-500'}`}>
                        <Text className="text-white text-4xl font-extrabold">{(transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING) ? '✓' : '✕'}</Text>
                      </View>
                      <Text className="text-3xl font-bold text-white text-center mb-3">
                        {(transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING) ? 'Payment Successful!' : 'Payment Failed'}
                      </Text>
                      <Text className="text-base text-neutral-400 text-center mb-8">
                        {(transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING)
                          ? 'Your transaction has been processed successfully.'
                          : error || 'There was an issue processing your payment.'}
                      </Text>
                      {transactionResult && (
                        <View className="w-full bg-neutral-900 p-4 rounded-2xl border border-neutral-800">
                          <View className="flex-row justify-between items-center py-2">
                            <Text className="text-base text-neutral-400 flex-1">Transaction ID</Text>
                            <Text className="text-base text-white font-semibold flex-[2] text-right" numberOfLines={1}>{transactionResult.id}</Text>
                          </View>
                          <View className="flex-row justify-between items-center py-2">
                            <Text className="text-base text-neutral-400 flex-1">Status</Text>
                            <Badge label={transactionResult.status} variant={transactionResult.status === TransactionStatus.COMPLETED ? 'success' : 'warning'} />
                          </View>
                        </View>
                      )}
                      <View className="w-full mt-8">
                        <Button title={transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING ? 'Finish' : 'Try Again'} size="lg" onPress={handleFinish} />
                      </View>
                    </>
                  )}
                </BottomSheetView>
              )}
            </OnboardingTemplate>
          </View>
        </BottomSheet>
      </GestureHandlerRootView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bottomSheetBackground: {
    backgroundColor: '#0a0a0a', // neutral-950
  },
  bottomSheetIndicator: {
    backgroundColor: '#404040', // neutral-700
    width: 48,
  },
  resultContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  }
});

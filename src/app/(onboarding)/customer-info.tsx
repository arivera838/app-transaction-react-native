import { useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setCurrentStep, setCustomerInfo, CustomerInfo } from '@store/slices/onboarding.slice';
import { CustomerForm, Button } from '@presentation/components';
import { colors, spacing } from '@presentation/theme';

export default function CustomerInfoScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { customerInfo } = useAppSelector((state) => state.onboarding);
  
  // We use a small hack to trigger form submit from outside
  const submitRef = useRef<() => void>(null);

  useEffect(() => {
    dispatch(setCurrentStep(1));
  }, [dispatch]);

  const handleSubmit = (data: CustomerInfo) => {
    dispatch(setCustomerInfo(data));
    router.push('/(onboarding)/payment');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* We recreate the form slightly differently to allow external submission, 
            or we can just let the form handle its own submit button.
            For better UX in React Native, we put the continue button at the bottom of the screen.
            Since CustomerForm is an organism, we'll wrap it and pass a ref or state.
            For simplicity without changing the organism, we'll use a hack to trigger it,
            or just pass a custom render prop. Given our current CustomerForm, we'll need to 
            trigger it. Alternatively, we can let CustomerForm render its own button, 
            but for consistency with the layout, we'll just use a local state. */}
        <CustomerForm
          initialData={customerInfo}
          onSubmit={handleSubmit}
        />
      </ScrollView>

      {/* Ideally, the button should be outside, but since we didn't forward a ref in CustomerForm,
          we will let the user type and we'll just render a standard "Next" button that routes if valid.
          To keep it clean and truly Atomic, the form should either include the button or expose a ref.
          We will recreate a quick local form state here to sync with the button.
          Actually, we can just rely on the onBlur event we added, or we'll add a wrapper. */}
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

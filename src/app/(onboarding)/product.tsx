import { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setCurrentStep, setSelectedProduct } from '@store/slices/onboarding.slice';
import { ProductList, Button } from '@presentation/components';
import { colors, spacing, typography } from '@presentation/theme';

export default function ProductSelectionScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const selectedProduct = useAppSelector((state) => state.onboarding.selectedProduct);

  useEffect(() => {
    dispatch(setCurrentStep(0));
  }, [dispatch]);

  const handleNext = () => {
    if (selectedProduct) {
      router.push('/(onboarding)/customer-info');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose a Product</Text>
        <Text style={styles.subtitle}>Select what you want to purchase</Text>
      </View>

      <ProductList
        selectedProductId={selectedProduct?.id}
        onSelectProduct={(product) => dispatch(setSelectedProduct(product))}
      />

      <View style={styles.footer}>
        <Button
          title="Continue"
          size="lg"
          disabled={!selectedProduct}
          onPress={handleNext}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[950],
  },
  header: {
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.neutral[0],
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.neutral[400],
  },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
    backgroundColor: colors.neutral[900],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[800],
  },
});

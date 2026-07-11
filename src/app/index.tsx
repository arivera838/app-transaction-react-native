import { useState, useEffect } from 'react';
import { View, StyleSheet, Text, SafeAreaView, StatusBar, Platform } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { AnimatedSplash, ProductList, Button } from '@presentation/components';
import { colors, typography, spacing } from '@presentation/theme';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setCurrentStep, updateCartItem } from '@store/slices/onboarding.slice';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback } from 'react';

export default function HomeScreen() {
  const [showSplash, setShowSplash] = useState(true);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.onboarding.cart);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  useFocusEffect(
    useCallback(() => {
      // Ensure we are at step 0 when viewing products
      dispatch(setCurrentStep(0));
    }, [dispatch])
  );

  const handleNext = () => {
    if (totalItems > 0) {
      // Moving to next step in the flow
      dispatch(setCurrentStep(1));
      router.push('/(onboarding)/customer-info');
    }
  };

  if (showSplash) {
    return <AnimatedSplash onFinish={() => setShowSplash(false)} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.neutral[950]} />
      <View style={styles.container}>
        <LinearGradient
          colors={[colors.neutral[950], colors.neutral[900]]}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.header}>
          <Text style={styles.title}>Premium Store</Text>
          <Text style={styles.subtitle}>Discover our exclusive selection</Text>
        </View>

        <View style={styles.listContainer}>
          <ProductList
            cart={cart}
            onUpdateQuantity={(product, quantity) => dispatch(updateCartItem({ product, quantity }))}
          />
        </View>

        <View style={styles.footer}>
          <Button
            title={totalItems > 0 ? `Continue (${totalItems} items)` : 'Continue'}
            size="lg"
            disabled={totalItems === 0}
            onPress={handleNext}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutral[950],
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.neutral[0],
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.neutral[400],
  },
  listContainer: {
    flex: 1,
  },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
    backgroundColor: colors.neutral[900],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[800],
  },
});

import { useState, useEffect } from 'react';
import { View, StyleSheet, Text, StatusBar, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { AnimatedSplash, ProductList, Button, OnboardingBackdrop } from '@presentation/components';
import { colors, typography, spacing } from '@presentation/theme';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setCurrentStep, updateCartItem } from '@store/slices/onboarding.slice';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback } from 'react';

export default function HomeScreen() {
  const [showSplash, setShowSplash] = useState(true);
  const [showBackdrop, setShowBackdrop] = useState(false);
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
      dispatch(setCurrentStep(1));
      setShowBackdrop(true);
    }
  };

  if (showSplash) {
    return <AnimatedSplash onFinish={() => setShowSplash(false)} />;
  }

  return (
    <SafeAreaView
      className="flex-1 bg-neutral-950"
      style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}
    >
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      <View className="flex-1">
        <LinearGradient
          colors={['#020617', '#0F172A']}
          className="absolute inset-0"
        />

        <View className="p-4 pt-5 pb-3">
          <Text className="text-3xl font-bold text-white mb-1">Premium Store</Text>
          <Text className="text-base text-neutral-400">Discover our exclusive selection</Text>
        </View>

        <View className="flex-1">
          <ProductList
            cart={cart}
            onUpdateQuantity={(product, quantity) => dispatch(updateCartItem({ product, quantity }))}
          />
        </View>

        <View className="p-4 pb-8 bg-neutral-900 border-t border-neutral-800">
          <Button
            title={totalItems > 0 ? `Pay by card (${totalItems} items)` : 'Pay by card'}
            size="lg"
            disabled={totalItems === 0}
            onPress={handleNext}
          />
        </View>
        
        <OnboardingBackdrop 
          visible={showBackdrop} 
          onClose={() => setShowBackdrop(false)} 
        />
      </View>
    </SafeAreaView>
  );
}

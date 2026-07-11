import { Stack } from 'expo-router';
import { OnboardingTemplate } from '@presentation/components';
import { useAppSelector } from '@store/hooks';
import { colors } from '@presentation/theme';

export default function OnboardingLayout() {
  const currentStep = useAppSelector((state) => state.onboarding.currentStep);

  return (
    <OnboardingTemplate currentStep={currentStep}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.neutral[950] },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="product" />
        <Stack.Screen name="customer-info" />
        <Stack.Screen name="payment" />
        <Stack.Screen name="confirmation" />
      </Stack>
    </OnboardingTemplate>
  );
}

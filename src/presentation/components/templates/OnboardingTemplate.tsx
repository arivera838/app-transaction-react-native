import React from 'react';
import { View, StyleSheet, Platform, StatusBar } from 'react-native';
import { StepIndicator } from '@presentation/components/molecules/StepIndicator';
import { colors } from '@presentation/theme';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  currentStep: number;
}

const steps = ['Details', 'Payment', 'Confirm'];

export function OnboardingTemplate({ children, currentStep }: OnboardingLayoutProps) {
  // Since Product is step 0 on home, and we are here starting at step 1 (Details),
  // we need to offset the step index for the UI Stepper so it highlights correctly.
  const uiStep = Math.max(0, currentStep - 1);

  return (
    <View className="flex-1 bg-neutral-950">
      <View className="flex-1">
        <View className="bg-neutral-900 border-b border-neutral-800 pb-2.5 pt-2">
          <StepIndicator currentStep={uiStep} totalSteps={3} labels={steps} />
        </View>
        <View className="flex-1">
          {children}
        </View>
      </View>
    </View>
  );
}

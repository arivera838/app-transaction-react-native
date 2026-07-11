import React from 'react';
import { View, StyleSheet, SafeAreaView, Platform, StatusBar } from 'react-native';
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
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.neutral[950]} />
      <View style={styles.container}>
        <View style={styles.header}>
          <StepIndicator currentStep={uiStep} totalSteps={3} labels={steps} />
        </View>
        <View style={styles.content}>
          {children}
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
    backgroundColor: colors.neutral[900],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[800],
    paddingBottom: 10,
  },
  content: {
    flex: 1,
  },
});

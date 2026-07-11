import React from 'react';
import { View, StyleSheet, SafeAreaView, Platform, StatusBar } from 'react-native';
import { StepIndicator } from '@presentation/components/molecules/StepIndicator';
import { colors } from '@presentation/theme';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  currentStep: number;
}

const steps = ['Product', 'Details', 'Payment', 'Confirm'];

export function OnboardingTemplate({ children, currentStep }: OnboardingLayoutProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.neutral[950]} />
      <View style={styles.container}>
        <View style={styles.header}>
          <StepIndicator currentStep={currentStep} totalSteps={4} labels={steps} />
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

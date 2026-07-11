import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, spacing, typography, borderRadius } from '@presentation/theme';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export function StepIndicator({ currentStep, totalSteps, labels }: StepIndicatorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.stepsRow}>
        {Array.from({ length: totalSteps }).map((_, index) => (
          <React.Fragment key={index}>
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.circle,
                  index < currentStep
                    ? styles.completed
                    : index === currentStep
                      ? styles.active
                      : styles.pending,
                ]}
              >
                {index < currentStep ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      index === currentStep ? styles.activeNumber : styles.pendingNumber,
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              {labels && labels[index] && (
                <Text
                  style={[
                    styles.label,
                    index <= currentStep ? styles.activeLabel : styles.pendingLabel,
                  ]}
                  numberOfLines={1}
                >
                  {labels[index]}
                </Text>
              )}
            </View>
            {index < totalSteps - 1 && (
              <View
                style={[
                  styles.connector,
                  index < currentStep ? styles.connectorCompleted : styles.connectorPending,
                ]}
              />
            )}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  stepItem: {
    alignItems: 'center',
    width: 60,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completed: {
    backgroundColor: colors.accent[500],
  },
  active: {
    backgroundColor: colors.primary[500],
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },
  pending: {
    backgroundColor: colors.neutral[800],
    borderWidth: 1.5,
    borderColor: colors.neutral[600],
  },
  checkmark: {
    color: colors.neutral[0],
    fontSize: 14,
    fontWeight: '700',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '700',
  },
  activeNumber: {
    color: colors.neutral[0],
  },
  pendingNumber: {
    color: colors.neutral[500],
  },
  connector: {
    height: 2,
    flex: 1,
    marginTop: 15,
    marginHorizontal: 4,
    borderRadius: 1,
  },
  connectorCompleted: {
    backgroundColor: colors.accent[500],
  },
  connectorPending: {
    backgroundColor: colors.neutral[700],
  },
  label: {
    ...typography.caption,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  activeLabel: {
    color: colors.neutral[200],
  },
  pendingLabel: {
    color: colors.neutral[500],
  },
});

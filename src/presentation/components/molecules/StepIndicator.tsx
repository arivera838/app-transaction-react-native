import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export function StepIndicator({ currentStep, totalSteps, labels }: StepIndicatorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {Array.from({ length: totalSteps }).map((_, index) => (
          <React.Fragment key={index}>
            <View style={styles.stepWrapper}>
              <View
                style={[
                  styles.circle,
                  index < currentStep
                    ? styles.circleCompleted
                    : index === currentStep
                      ? styles.circleActive
                      : styles.circlePending
                ]}
              >
                {index < currentStep ? (
                  <Text style={styles.iconCompleted}>✓</Text>
                ) : (
                  <Text
                    style={[
                      styles.numberText,
                      index === currentStep ? styles.numberTextActive : styles.numberTextPending
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              {labels && labels[index] && (
                <Text
                  style={[
                    styles.labelText,
                    index <= currentStep ? styles.labelTextActive : styles.labelTextPending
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
                  styles.line,
                  index < currentStep ? styles.lineCompleted : styles.linePending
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  stepWrapper: {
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
  circleCompleted: {
    backgroundColor: '#059669', // accent-500
  },
  circleActive: {
    backgroundColor: '#0ea5e9', // primary-500
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 5,
  },
  circlePending: {
    backgroundColor: '#262626', // neutral-800
    borderWidth: 1.5,
    borderColor: '#525252', // neutral-600
  },
  iconCompleted: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  numberText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  numberTextActive: {
    color: '#ffffff',
  },
  numberTextPending: {
    color: '#737373', // neutral-500
  },
  labelText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  labelTextActive: {
    color: '#e5e5e5', // neutral-200
  },
  labelTextPending: {
    color: '#737373', // neutral-500
  },
  line: {
    height: 2,
    flex: 1,
    marginTop: 15,
    marginHorizontal: 4,
    borderRadius: 2,
  },
  lineCompleted: {
    backgroundColor: '#059669', // accent-500
  },
  linePending: {
    backgroundColor: '#404040', // neutral-700
  }
});

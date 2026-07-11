import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setCurrentStep, resetOnboarding } from '@store/slices/onboarding.slice';
import { Button, Badge } from '@presentation/components';
import { colors, spacing, typography } from '@presentation/theme';
import { TransactionStatus } from '@domain/enums';

export default function ConfirmationScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { transactionResult, error } = useAppSelector((state) => state.onboarding);

  useEffect(() => {
    dispatch(setCurrentStep(3));
  }, [dispatch]);

  const handleFinish = () => {
    dispatch(resetOnboarding());
    router.replace('/');
  };

  if (!transactionResult && !error) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Loading...</Text>
      </View>
    );
  }

  const isSuccess = transactionResult?.status === TransactionStatus.COMPLETED || transactionResult?.status === TransactionStatus.PENDING;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, isSuccess ? styles.iconSuccess : styles.iconError]}>
          <Text style={styles.icon}>{isSuccess ? '✓' : '✕'}</Text>
        </View>

        <Text style={styles.title}>
          {isSuccess ? 'Payment Successful!' : 'Payment Failed'}
        </Text>

        <Text style={styles.message}>
          {isSuccess
            ? 'Your transaction has been processed successfully. Thank you for your purchase.'
            : error || 'There was an issue processing your payment. Please try again.'}
        </Text>

        {transactionResult && (
          <View style={styles.details}>
            <View style={styles.row}>
              <Text style={styles.label}>Transaction ID</Text>
              <Text style={styles.value} numberOfLines={1}>{transactionResult.id}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Status</Text>
              <Badge 
                label={transactionResult.status} 
                variant={transactionResult.status === TransactionStatus.COMPLETED ? 'success' : 'warning'} 
              />
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Amount</Text>
              <Text style={styles.value}>
                ${transactionResult.amount.toLocaleString('en-US')} {transactionResult.currency}
              </Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Button
          title={isSuccess ? 'Back to Home' : 'Try Again'}
          size="lg"
          variant={isSuccess ? 'primary' : 'outline'}
          onPress={handleFinish}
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
  content: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconSuccess: {
    backgroundColor: colors.accent[500],
    shadowColor: colors.accent[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  iconError: {
    backgroundColor: colors.danger[500],
    shadowColor: colors.danger[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  icon: {
    color: colors.neutral[0],
    fontSize: 40,
    fontWeight: '800',
  },
  title: {
    ...typography.h1,
    color: colors.neutral[0],
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  message: {
    ...typography.body,
    color: colors.neutral[400],
    textAlign: 'center',
    marginBottom: spacing['2xl'],
    lineHeight: 24,
  },
  details: {
    width: '100%',
    backgroundColor: colors.neutral[900],
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  label: {
    ...typography.body,
    color: colors.neutral[400],
    flex: 1,
  },
  value: {
    ...typography.body,
    color: colors.neutral[0],
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
    backgroundColor: colors.neutral[900],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[800],
  },
});

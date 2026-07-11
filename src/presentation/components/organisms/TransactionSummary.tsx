import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '@presentation/theme';
import type { Product } from '@domain/entities';

interface CartItem {
  product: Product;
  quantity: number;
}

interface TransactionSummaryProps {
  cart: CartItem[];
}

export function TransactionSummary({ cart }: TransactionSummaryProps) {
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Summary</Text>
      
      {cart.map((item) => (
        <View key={item.product.id} style={styles.row}>
          <Text style={styles.label} numberOfLines={1}>
            {item.product.name} (x{item.quantity})
          </Text>
          <Text style={styles.value}>
            ${(item.product.price * item.quantity).toLocaleString('en-US')}
          </Text>
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>
          ${total.toLocaleString('en-US')}
          <Text style={styles.currency}> COP</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[800],
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.neutral[700],
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.subtitle,
    color: colors.neutral[300],
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.body,
    color: colors.neutral[0],
    flex: 1,
    paddingRight: spacing.md,
  },
  value: {
    ...typography.body,
    color: colors.neutral[0],
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[700],
    marginVertical: spacing.md,
  },
  totalLabel: {
    ...typography.h3,
    color: colors.neutral[0],
  },
  totalValue: {
    ...typography.h2,
    color: colors.primary[400],
  },
  currency: {
    ...typography.bodySmall,
    color: colors.neutral[400],
  },
});

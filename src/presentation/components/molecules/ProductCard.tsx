import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { colors, spacing, borderRadius, typography } from '@presentation/theme';
import { Badge } from '@presentation/components/atoms/Badge';
import type { Product } from '@domain/entities';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, isSelected, onSelect }: ProductCardProps) {
  const stockVariant = product.stock > 10 ? 'success' : product.stock > 0 ? 'warning' : 'danger';
  const stockLabel = product.stock > 0 ? `${product.stock} in stock` : 'Out of stock';

  return (
    <TouchableOpacity
      onPress={() => onSelect(product)}
      activeOpacity={0.85}
      disabled={product.stock === 0}
      style={[
        styles.container,
        isSelected && styles.selected,
        product.stock === 0 && styles.outOfStock,
      ]}
    >
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        contentFit="cover"
        transition={300}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          {isSelected && (
            <View style={styles.checkContainer}>
              <Text style={styles.check}>✓</Text>
            </View>
          )}
        </View>
        <View style={styles.meta}>
          <Badge label={product.category} variant="info" />
          <Badge label={stockLabel} variant={stockVariant} />
        </View>
        <Text style={styles.price}>
          ${product.price.toLocaleString('en-US', { minimumFractionDigits: 0 })}
          <Text style={styles.currency}> COP</Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[800],
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: spacing.lg,
  },
  selected: {
    borderColor: colors.primary[400],
    backgroundColor: colors.neutral[800],
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  outOfStock: {
    opacity: 0.5,
  },
  image: {
    width: '100%',
    height: 160,
  },
  content: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.h3,
    color: colors.neutral[0],
    flex: 1,
  },
  checkContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  check: {
    color: colors.neutral[0],
    fontSize: 12,
    fontWeight: '800',
  },
  meta: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  price: {
    ...typography.h2,
    color: colors.primary[300],
  },
  currency: {
    ...typography.bodySmall,
    color: colors.neutral[400],
  },
});

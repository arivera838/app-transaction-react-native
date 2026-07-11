import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { colors, spacing, borderRadius, typography } from '@presentation/theme';
import { Badge } from '@presentation/components/atoms/Badge';
import type { Product } from '@domain/entities';

interface ProductCardProps {
  product: Product;
  quantity: number;
  onUpdateQuantity: (quantity: number) => void;
}

export function ProductCard({ product, quantity, onUpdateQuantity }: ProductCardProps) {
  const stockVariant = product.stock > 10 ? 'success' : product.stock > 0 ? 'warning' : 'danger';
  const stockLabel = product.stock > 0 ? `${product.stock} in stock` : 'Out of stock';

  const isSelected = quantity > 0;

  const handleCardPress = () => {
    if (quantity === 0 && product.stock > 0) {
      onUpdateQuantity(1);
    }
  };

  const handleIncrement = () => {
    if (quantity < product.stock) {
      onUpdateQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 0) {
      onUpdateQuantity(quantity - 1);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={quantity > 0 || product.stock === 0}
      onPress={handleCardPress}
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
        </View>
        <View style={styles.meta}>
          <Badge label={product.category} variant="info" />
          <Badge label={stockLabel} variant={stockVariant} />
        </View>
        <View style={styles.footer}>
          <Text style={styles.price}>
            ${product.price.toLocaleString('en-US', { minimumFractionDigits: 0 })}
            <Text style={styles.currency}> COP</Text>
          </Text>

          {quantity > 0 && (
            <View style={styles.stepper}>
              <TouchableOpacity 
                style={[styles.stepButton, quantity === 0 && styles.stepButtonDisabled]} 
                onPress={handleDecrement}
                disabled={quantity === 0}
              >
                <Text style={styles.stepIcon}>-</Text>
              </TouchableOpacity>
              
              <Text style={styles.quantityText}>{quantity}</Text>
              
              <TouchableOpacity 
                style={[styles.stepButton, (quantity >= product.stock || product.stock === 0) && styles.stepButtonDisabled]} 
                onPress={handleIncrement}
                disabled={quantity >= product.stock || product.stock === 0}
              >
                <Text style={styles.stepIcon}>+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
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
  meta: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 36, // Fixed height to prevent layout shift when stepper appears
  },
  price: {
    ...typography.h2,
    color: colors.primary[300],
    lineHeight: 36,
  },
  currency: {
    ...typography.bodySmall,
    color: colors.neutral[400],
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[700],
    borderRadius: 20,
    padding: 2,
  },
  stepButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonDisabled: {
    opacity: 0.3,
  },
  stepIcon: {
    ...typography.h3,
    color: colors.neutral[0],
    marginTop: -2,
  },
  quantityText: {
    ...typography.h3,
    color: colors.neutral[0],
    minWidth: 32,
    textAlign: 'center',
  },
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import { colors } from '@presentation/theme';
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
    >
      <View style={[
        styles.cardContainer,
        isSelected ? styles.cardSelected : styles.cardUnselected,
        product.stock === 0 ? styles.opacity50 : null
      ]}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        <View style={styles.contentContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>{product.name}</Text>
          </View>
          <View style={styles.badgeRow}>
            <Badge label={product.category} variant="info" />
            <Badge label={stockLabel} variant={stockVariant} />
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              ${product.price.toLocaleString('en-US', { minimumFractionDigits: 0 })}
              <Text style={styles.currency}> COP</Text>
            </Text>

            {quantity > 0 && (
              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleDecrement}
                  disabled={quantity === 0}
                >
                  <View style={[styles.quantityButton, quantity === 0 ? styles.opacity30 : null]}>
                    <Text style={styles.quantityButtonText}>-</Text>
                  </View>
                </TouchableOpacity>

                <Text style={styles.quantityText}>{quantity}</Text>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleIncrement}
                  disabled={quantity >= product.stock || product.stock === 0}
                >
                  <View style={[styles.quantityButton, (quantity >= product.stock || product.stock === 0) ? styles.opacity30 : null]}>
                    <Text style={styles.quantityButtonText}>+</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#262626', // bg-neutral-800
    borderRadius: 12, // rounded-xl
    overflow: 'hidden',
    borderWidth: 2,
    marginBottom: 16, // mb-4
  },
  cardSelected: {
    borderColor: '#38bdf8', // border-primary-400
    shadowColor: '#0ea5e9', // shadow-primary-500
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  cardUnselected: {
    borderColor: 'transparent',
  },
  opacity50: {
    opacity: 0.5,
  },
  opacity30: {
    opacity: 0.3,
  },
  image: {
    width: '100%',
    height: 160,
  },
  contentContainer: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 36,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#7dd3fc', // text-primary-300
    lineHeight: 36,
  },
  currency: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#a3a3a3', // text-neutral-400
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#404040', // bg-neutral-700
    borderRadius: 9999,
    padding: 2,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#525252', // bg-neutral-600
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: -2,
  },
  quantityText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    minWidth: 32,
    textAlign: 'center',
  }
});

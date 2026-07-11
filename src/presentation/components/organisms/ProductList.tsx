import React from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, Text } from 'react-native';
import { ProductCard } from '@presentation/components/molecules/ProductCard';
import { useGetProductsQuery } from '@store/api/productApi';
import { spacing, typography, colors } from '@presentation/theme';
import type { Product } from '@domain/entities';

interface ProductListProps {
  selectedProductId?: string;
  onSelectProduct: (product: Product) => void;
}

export function ProductList({ selectedProductId, onSelectProduct }: ProductListProps) {
  const { data, isLoading, error } = useGetProductsQuery({ limit: 10 });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Failed to load products. Please try again.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={data.items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          isSelected={item.id === selectedProductId}
          onSelect={onSelectProduct}
        />
      )}
      ListEmptyComponent={
        <Text style={styles.empty}>No products available at the moment.</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  error: {
    ...typography.body,
    color: colors.danger[400],
    textAlign: 'center',
  },
  empty: {
    ...typography.body,
    color: colors.neutral[400],
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});

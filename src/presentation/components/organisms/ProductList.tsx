import React, { useState, useMemo } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, Text, ScrollView, TouchableOpacity } from 'react-native';
import { ProductCard } from '@presentation/components/molecules/ProductCard';
import { useGetProductsQuery } from '@store/api/productApi';
import { spacing, typography, colors, borderRadius } from '@presentation/theme';
import type { Product } from '@domain/entities';

interface ProductListProps {
  cart: { product: Product; quantity: number }[];
  onUpdateQuantity: (product: Product, quantity: number) => void;
}

export function ProductList({ cart, onUpdateQuantity }: ProductListProps) {
  const { data, isLoading, error } = useGetProductsQuery({ limit: 10 });
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    if (!data?.items) return ['All'];
    const uniqueCategories = Array.from(new Set(data.items.map(item => item.category)));
    return ['All', ...uniqueCategories];
  }, [data?.items]);

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    if (selectedCategory === 'All') return data.items;
    return data.items.filter(item => item.category === selectedCategory);
  }, [data?.items, selectedCategory]);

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

  const getQuantity = (productId: string) => {
    const item = cart.find(i => i.product.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabsContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {categories.map(category => {
            const isSelected = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.tab,
                  isSelected && styles.tabSelected
                ]}
              >
                <Text style={[
                  styles.tabText,
                  isSelected && styles.tabTextSelected
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            quantity={getQuantity(item.id)}
            onUpdateQuantity={(quantity) => onUpdateQuantity(item, quantity)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No products available at the moment.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsContainer: {
    marginBottom: spacing.md,
  },
  tabsScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[800],
    borderWidth: 1,
    borderColor: colors.neutral[700],
  },
  tabSelected: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  tabText: {
    ...typography.bodySmall,
    color: colors.neutral[300],
    fontWeight: '500',
  },
  tabTextSelected: {
    color: colors.neutral[0],
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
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

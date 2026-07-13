import React, { useState, useMemo } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, Text, ScrollView, Pressable } from 'react-native';
import { ProductCard } from '@presentation/components/molecules/ProductCard';
import { useGetProductsQuery } from '@store/api/productApi';
import { spacing, typography, colors, borderRadius } from '@presentation/theme';
import type { Product } from '@domain/entities';

interface ProductListProps {
  cart: { product: Product; quantity: number }[];
  onUpdateQuantity: (product: Product, quantity: number) => void;
}

export function ProductList({ cart = [], onUpdateQuantity }: ProductListProps) {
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
      <View className="flex-1 justify-center items-center p-5">
        <ActivityIndicator testID="loading-indicator" size="large" color="#6366F1" />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View className="flex-1 justify-center items-center p-5">
        <Text className="text-base text-danger-400 text-center">Failed to load products. Please try again.</Text>
      </View>
    );
  }

  const getQuantity = (productId: string) => {
    const item = cart.find(i => i.product.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <View className="flex-1">
      <View className="mb-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {categories.map(category => {
            const isSelected = selectedCategory === category;
            return (
              <Pressable
                key={category}
                style={[
                  styles.categoryPill,
                  selectedCategory === category ? styles.categoryPillSelected : styles.categoryPillUnselected
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === category ? styles.categoryTextSelected : styles.categoryTextUnselected
                ]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            quantity={getQuantity(item.id)}
            onUpdateQuantity={(quantity) => onUpdateQuantity(item, quantity)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No products available at the moment.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9999,
    marginRight: 8,
  },
  categoryPillSelected: {
    backgroundColor: '#0ea5e9', // bg-primary-500
  },
  categoryPillUnselected: {
    backgroundColor: '#262626', // bg-neutral-800
  },
  categoryText: {
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#ffffff',
  },
  categoryTextUnselected: {
    color: '#a3a3a3', // text-neutral-400
  },
  emptyText: {
    fontSize: 16, // text-base
    color: '#a3a3a3', // text-neutral-400
    textAlign: 'center',
    marginTop: 20, // mt-5
  }
});

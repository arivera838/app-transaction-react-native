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
    <View className="bg-neutral-800 p-4 rounded-xl border border-neutral-700 mb-4">
      <Text className="text-lg font-semibold text-neutral-300 mb-3">Order Summary</Text>
      
      {cart.map((item) => (
        <View key={item.product.id} className="flex-row justify-between items-center mb-2">
          <Text className="text-base text-white flex-1 pr-3" numberOfLines={1}>
            {item.product.name} (x{item.quantity})
          </Text>
          <Text className="text-base text-white font-medium">
            ${(item.product.price * item.quantity).toLocaleString('en-US')}
          </Text>
        </View>
      ))}

      <View className="h-[1px] bg-neutral-700 my-3" />

      <View className="flex-row justify-between items-center">
        <Text className="text-xl font-bold text-white">Total</Text>
        <Text className="text-2xl font-bold text-primary-400">
          ${total.toLocaleString('en-US')}
          <Text className="text-sm font-normal text-neutral-400"> COP</Text>
        </Text>
      </View>
    </View>
  );
}

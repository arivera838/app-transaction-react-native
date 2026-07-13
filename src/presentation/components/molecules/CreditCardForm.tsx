import React from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FontAwesome } from '@expo/vector-icons';
import { Input } from '@presentation/components/atoms/Input';
import { Button } from '@presentation/components/atoms/Button';
import { spacing, typography, colors, borderRadius } from '@presentation/theme';
import { CardData } from '@domain/entities';

const cardSchema = z.object({
  number: z
    .string()
    .min(15, 'Card number must be at least 15 digits')
    .max(19, 'Card number is too long')
    .regex(/^[\d\s]+$/, 'Only digits and spaces allowed'),
  cardHolder: z.string().min(3, 'Name is too short').max(50, 'Name is too long'),
  expMonth: z
    .string()
    .length(2, 'Must be 2 digits')
    .regex(/^(0[1-9]|1[0-2])$/, 'Invalid month (01-12)'),
  expYear: z
    .string()
    .length(2, 'Must be 2 digits')
    .regex(/^\d{2}$/, 'Invalid year'),
  cvc: z
    .string()
    .min(3, 'CVC must be 3 or 4 digits')
    .max(4, 'CVC must be 3 or 4 digits')
    .regex(/^\d+$/, 'Only digits allowed'),
  cardType: z.enum(['CREDIT', 'DEBIT']),
});

interface CreditCardFormProps {
  onSubmit: (data: CardData) => void;
  isProcessing?: boolean;
  initialData?: CardData | null;
}

const getCardIcon = (number: string): string => {
  const num = number.replace(/\D/g, '');
  if (num.startsWith('4')) return 'cc-visa';
  if (/^5[1-5]/.test(num) || /^2[2-7]/.test(num)) return 'cc-mastercard';
  if (/^3[47]/.test(num)) return 'cc-amex';
  if (/^6(011|5|4|22)/.test(num)) return 'cc-discover';
  return 'credit-card';
};

export function CreditCardForm({ onSubmit, isProcessing, initialData }: CreditCardFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CardData>({
    resolver: zodResolver(cardSchema),
    values: {
      number: initialData?.number ? initialData.number.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim() : '',
      cardHolder: initialData?.cardHolder || '',
      expMonth: initialData?.expMonth || '',
      expYear: initialData?.expYear || '',
      cvc: '',
      cardType: initialData?.cardType || 'CREDIT',
    },
  });

  const cardNumber = useWatch({ control, name: 'number', defaultValue: '' });
  const iconName = getCardIcon(cardNumber);

  const handleFormSubmit = (data: CardData) => {
    onSubmit({
      ...data,
      number: data.number.replace(/\s/g, ''),
    });
  };

  return (
    <View className="bg-neutral-800 p-4 rounded-xl border border-neutral-700">
      <Text className="text-xl font-bold text-white mb-4">Payment Details</Text>

      <Controller
        control={control}
        name="cardType"
        render={({ field: { onChange, value } }) => (
          <View className="mb-4">
            <Text className="text-sm text-neutral-400 mb-2 font-medium">Card Type</Text>
            <View className="flex-row gap-3">
              <Pressable
                testID="credit-button"
                onPress={() => !isProcessing && onChange('CREDIT')}
                className={`flex-1 p-3 rounded-lg border flex-row justify-center items-center ${
                  value === 'CREDIT' ? 'bg-primary-500/20 border-primary-500' : 'bg-neutral-900 border-neutral-700'
                }`}
              >
                <Text className={`font-semibold ${value === 'CREDIT' ? 'text-primary-400' : 'text-neutral-400'}`}>
                  Credit
                </Text>
              </Pressable>
              <Pressable
                testID="debit-button"
                onPress={() => !isProcessing && onChange('DEBIT')}
                className={`flex-1 p-3 rounded-lg border flex-row justify-center items-center ${
                  value === 'DEBIT' ? 'bg-primary-500/20 border-primary-500' : 'bg-neutral-900 border-neutral-700'
                }`}
              >
                <Text className={`font-semibold ${value === 'DEBIT' ? 'text-primary-400' : 'text-neutral-400'}`}>
                  Debit
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <Controller
        control={control}
        name="number"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="card-number-input"
            label="Card Number"
            keyboardType="numeric"
            maxLength={19}
            value={value}
            onBlur={onBlur}
            onChangeText={(text) => {
              const formatted = text.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
              onChange(formatted);
            }}
            error={errors.number?.message}
            editable={!isProcessing}
            rightIcon={<FontAwesome name={iconName as any} size={24} color="#94A3B8" />}
          />
        )}
      />

      <Controller
        control={control}
        name="cardHolder"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="card-holder-input"
            label="Cardholder Name"
            autoCapitalize="words"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.cardHolder?.message}
            editable={!isProcessing}
          />
        )}
      />

      <View className="flex-row items-start gap-2">
        <View className="flex-[2]">
          <Controller
            control={control}
            name="expMonth"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                testID="exp-month-input"
                label="MM"
                keyboardType="numeric"
                maxLength={2}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.expMonth?.message}
                editable={!isProcessing}
              />
            )}
          />
        </View>
        <Text className="text-2xl font-bold text-neutral-500 mt-2">/</Text>
        <View className="flex-[2]">
          <Controller
            control={control}
            name="expYear"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                testID="exp-year-input"
                label="YY"
                keyboardType="numeric"
                maxLength={2}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.expYear?.message}
                editable={!isProcessing}
              />
            )}
          />
        </View>
        <View className="flex-[3]">
          <Controller
            control={control}
            name="cvc"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                testID="cvc-input"
                label="CVC"
                keyboardType="numeric"
                maxLength={4}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.cvc?.message}
                editable={!isProcessing}
              />
            )}
          />
        </View>
      </View>

      <View className="mt-5">
        <Button
          testID="pay-button"
          title={isProcessing ? 'Processing Payment...' : 'Pay Now'}
          onPress={handleSubmit(handleFormSubmit)}
          size="lg"
          loading={isProcessing}
        />
      </View>
    </View>
  );
}

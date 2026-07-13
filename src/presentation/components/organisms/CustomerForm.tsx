import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@presentation/components/atoms/Input';
import { Button } from '@presentation/components/atoms/Button';
import { spacing, typography, colors, borderRadius } from '@presentation/theme';
import type { CustomerInfo } from '@store/slices/onboarding.slice';

const customerSchema = z.object({
  fullName: z.string().min(3, 'Full name is required').max(100),
  email: z.string().email('Please enter a valid email address'),
});

interface CustomerFormProps {
  initialData?: CustomerInfo | null;
  onSubmit: (data: CustomerInfo) => void;
  id?: string;
}

export function CustomerForm({ initialData, onSubmit, id }: CustomerFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerInfo>({
    resolver: zodResolver(customerSchema),
    values: {
      fullName: initialData?.fullName || '',
      email: initialData?.email || '',
    },
  });

  // Use a hack to allow parent to trigger submit via an invisible button or imperative handle
  // For React Native, it's easier if this component renders its own "Next" button,
  // but to keep it as a pure form organism, we will expose the submit handler.
  // We'll wrap the form in a view that auto-submits when blur happens on the last field,
  // or the parent will pass a ref. For simplicity, we just export it.

  return (
    <View className="bg-neutral-800 p-4 rounded-xl border border-neutral-700">
      <Text className="text-xl font-bold text-white mb-1">Personal Information</Text>
      <Text className="text-sm text-neutral-400 mb-5">Please provide your details to complete the purchase.</Text>

      <Controller
        control={control}
        name="fullName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="full-name-input"
            label="Full Name"
            autoCapitalize="words"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.fullName?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="email-input"
            label="Email Address"
            autoCapitalize="none"
            keyboardType="email-address"
            value={value}
            onBlur={() => {
              onBlur();
            }}
            onChangeText={onChange}
            error={errors.email?.message}
          />
        )}
      />

      <View className="mt-5">
        <Button
          testID="continue-button"
          title="Continue to Payment"
          onPress={handleSubmit(onSubmit)}
          size="lg"
        />
      </View>
    </View>
  );
}

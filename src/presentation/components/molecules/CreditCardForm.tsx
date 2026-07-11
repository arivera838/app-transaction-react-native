import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
});

interface CreditCardFormProps {
  onSubmit: (data: CardData) => void;
  isProcessing?: boolean;
}

export function CreditCardForm({ onSubmit, isProcessing }: CreditCardFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CardData>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      number: '',
      cardHolder: '',
      expMonth: '',
      expYear: '',
      cvc: '',
    },
  });

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Details</Text>
      
      <Controller
        control={control}
        name="number"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Card Number"
            placeholder="0000 0000 0000 0000"
            keyboardType="numeric"
            maxLength={19}
            value={value}
            onBlur={onBlur}
            onChangeText={(text) => onChange(formatCardNumber(text))}
            error={errors.number?.message}
            editable={!isProcessing}
          />
        )}
      />

      <Controller
        control={control}
        name="cardHolder"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Cardholder Name"
            placeholder="John Doe"
            autoCapitalize="words"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.cardHolder?.message}
            editable={!isProcessing}
          />
        )}
      />

      <View style={styles.row}>
        <View style={styles.flex2}>
          <Controller
            control={control}
            name="expMonth"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="MM"
                placeholder="12"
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
        <Text style={styles.slash}>/</Text>
        <View style={styles.flex2}>
          <Controller
            control={control}
            name="expYear"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="YY"
                placeholder="25"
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
        <View style={styles.flex3}>
          <Controller
            control={control}
            name="cvc"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="CVC"
                placeholder="123"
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

      <View style={styles.buttonContainer}>
        <Button
          title={isProcessing ? 'Processing Payment...' : 'Pay Now'}
          onPress={handleSubmit(onSubmit)}
          size="lg"
          loading={isProcessing}
        />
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
  },
  title: {
    ...typography.h3,
    color: colors.neutral[0],
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  flex2: {
    flex: 2,
  },
  flex3: {
    flex: 3,
  },
  slash: {
    ...typography.h2,
    color: colors.neutral[500],
    marginTop: spacing.sm,
  },
  buttonContainer: {
    marginTop: spacing.xl,
  },
});

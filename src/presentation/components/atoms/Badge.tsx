import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  successBg: { backgroundColor: '#f0fdf4' }, // bg-accent-50
  successText: { color: '#16a34a' }, // text-accent-600
  warningBg: { backgroundColor: '#fefce8' }, // bg-warning-50
  warningText: { color: '#eab308' }, // text-warning-500
  dangerBg: { backgroundColor: '#fef2f2' }, // bg-danger-50
  dangerText: { color: '#ef4444' }, // text-danger-500
  infoBg: { backgroundColor: '#f0f9ff' }, // bg-primary-50
  infoText: { color: '#0284c7' }, // text-primary-600
  neutralBg: { backgroundColor: '#f5f5f5' }, // bg-neutral-100
  neutralText: { color: '#525252' }, // text-neutral-600
});

const variantStyles: Record<BadgeVariant, { bg: any; text: any }> = {
  success: { bg: styles.successBg, text: styles.successText },
  warning: { bg: styles.warningBg, text: styles.warningText },
  danger: { bg: styles.dangerBg, text: styles.dangerText },
  info: { bg: styles.infoBg, text: styles.infoText },
  neutral: { bg: styles.neutralBg, text: styles.neutralText },
};

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const variantStyle = variantStyles[variant];

  return (
    <View style={[styles.container, variantStyle.bg]}>
      <Text style={[styles.text, variantStyle.text]}>{label}</Text>
    </View>
  );
}

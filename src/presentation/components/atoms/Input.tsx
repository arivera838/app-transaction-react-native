import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, Text, StyleSheet, Animated, TextInputProps } from 'react-native';
import { colors, borderRadius, typography, spacing } from '@presentation/theme';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, value, onFocus, onBlur, ...rest }: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const animatedLabel = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedLabel, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value, animatedLabel]);

  const labelTop = animatedLabel.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 4],
  });

  const labelFontSize = animatedLabel.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 12],
  });

  const borderColor = error
    ? colors.danger[500]
    : isFocused
      ? colors.primary[400]
      : colors.neutral[700];

  const backgroundColor = isFocused ? colors.neutral[800] : colors.neutral[900];

  return (
    <View style={styles.container}>
      <View style={[styles.inputWrapper, { borderColor, backgroundColor }]}>
        {icon && <View style={styles.iconWrapper}>{icon}</View>}
        <View style={styles.inputContent}>
          <Animated.Text
            style={[
              styles.label,
              {
                top: labelTop,
                fontSize: labelFontSize,
                color: error ? colors.danger[400] : isFocused ? colors.primary[300] : colors.neutral[400],
              },
            ]}
          >
            {label}
          </Animated.Text>
          <TextInput
            value={value}
            style={[styles.input, icon ? { paddingLeft: 0 } : undefined]}
            placeholderTextColor={colors.neutral[600]}
            selectionColor={colors.primary[400]}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            {...rest}
          />
        </View>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    minHeight: 56,
  },
  iconWrapper: {
    marginRight: spacing.sm,
  },
  inputContent: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    left: 0,
    fontWeight: '500',
  },
  input: {
    ...typography.body,
    color: colors.neutral[0],
    paddingTop: 16,
    paddingBottom: 4,
    height: 54,
  },
  error: {
    ...typography.caption,
    color: colors.danger[400],
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});

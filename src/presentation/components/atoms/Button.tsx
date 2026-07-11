import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, borderRadius, typography } from '@presentation/theme';

type ButtonVariant = 'primary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

const sizeMap: Record<ButtonSize, { height: number; paddingHorizontal: number; textStyle: TextStyle }> = {
  sm: { height: 40, paddingHorizontal: 16, textStyle: typography.buttonSmall },
  md: { height: 52, paddingHorizontal: 24, textStyle: typography.button },
  lg: { height: 60, paddingHorizontal: 32, textStyle: typography.button },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const sizeConfig = sizeMap[size];
  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[{ opacity: isDisabled ? 0.5 : 1 }, style]}
      >
        <LinearGradient
          colors={[gradients.primary[0], gradients.primary[1], gradients.primary[2]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.base,
            {
              height: sizeConfig.height,
              paddingHorizontal: sizeConfig.paddingHorizontal,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={colors.neutral[0]} size="small" />
          ) : (
            <>
              {icon}
              <Text style={[sizeConfig.textStyle, styles.primaryText, textStyle]}>{title}</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      style={[
        styles.base,
        variant === 'outline' ? styles.outline : styles.ghost,
        {
          height: sizeConfig.height,
          paddingHorizontal: sizeConfig.paddingHorizontal,
          opacity: isDisabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary[400]} size="small" />
      ) : (
        <>
          {icon}
          <Text
            style={[
              sizeConfig.textStyle,
              variant === 'outline' ? styles.outlineText : styles.ghostText,
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: {
    color: colors.neutral[0],
  },
  outline: {
    borderWidth: 1.5,
    borderColor: colors.primary[400],
    backgroundColor: 'transparent',
  },
  outlineText: {
    color: colors.primary[400],
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: colors.primary[400],
  },
});

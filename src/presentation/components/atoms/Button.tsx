import React from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type ButtonVariant = 'primary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  textClassName?: string;
  icon?: React.ReactNode;
  testID?: string;
}

const sizeConfig: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: 'h-10 px-4', text: 'text-sm font-semibold tracking-wide' },
  md: { container: 'h-[52px] px-6', text: 'text-base font-bold tracking-wide' },
  lg: { container: 'h-[60px] px-8', text: 'text-base font-bold tracking-wide' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  textClassName = '',
  icon,
  testID,
}: ButtonProps) {
  const { container: sizeContainerClass, text: sizeTextClass } = sizeConfig[size];
  const isDisabled = disabled || loading;
  
  const baseContainerClass = 'flex-row items-center justify-center gap-2 rounded-2xl';

  if (variant === 'primary') {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        disabled={isDisabled}
        className={`${isDisabled ? 'opacity-50' : 'opacity-100'} active:opacity-85 ${className}`}
      >
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className={`${baseContainerClass} ${sizeContainerClass} w-full`}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              {icon}
              <Text className={`text-white ${sizeTextClass} ${textClassName}`}>{title}</Text>
            </>
          )}
        </LinearGradient>
      </Pressable>
    );
  }

  const variantClass = variant === 'outline' 
    ? 'border-[1.5px] border-primary-400 bg-transparent' 
    : 'bg-transparent';
  
  const variantTextClass = 'text-primary-400';

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      className={`${baseContainerClass} ${sizeContainerClass} ${variantClass} ${isDisabled ? 'opacity-50' : 'opacity-100'} active:opacity-70 ${className}`}
    >
      {loading ? (
        <ActivityIndicator color="#818CF8" size="small" />
      ) : (
        <>
          {icon}
          <Text className={`${sizeTextClass} ${variantTextClass} ${textClassName}`}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

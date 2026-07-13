import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, Text, Animated, TextInputProps } from 'react-native';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

export function Input({ label, error, icon, rightIcon, value, onFocus, onBlur, className = '', ...rest }: InputProps) {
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

  const borderColorClass = error
    ? 'border-danger-500'
    : isFocused
      ? 'border-primary-400'
      : 'border-neutral-700';

  const backgroundColorClass = isFocused ? 'bg-neutral-800' : 'bg-neutral-900';

  // For animated text color we still need JS values because Animated doesn't interpolate Tailwind class strings
  const labelColor = error ? '#EF4444' : isFocused ? '#A5B4FC' : '#94A3B8';

  return (
    <View className={`mb-4 ${className}`}>
      <View className={`flex-row items-center border-[1.5px] rounded-xl px-4 min-h-[56px] ${borderColorClass} ${backgroundColorClass}`}>
        {icon && <View className="mr-2">{icon}</View>}
        
        <View className="flex-1 justify-center relative">
          <Animated.Text
            style={{
              position: 'absolute',
              left: 0,
              fontWeight: '500',
              top: labelTop,
              fontSize: labelFontSize,
              color: labelColor,
            }}
          >
            {label}
          </Animated.Text>
          <TextInput
            value={value}
            className={`text-neutral-0 pt-4 pb-1 h-[54px] text-base ${icon ? 'pl-0' : ''}`}
            placeholderTextColor="#475569" // neutral-600
            selectionColor="#818CF8" // primary-400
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
        
        {rightIcon && <View className="ml-2">{rightIcon}</View>}
      </View>
      {error && <Text className="text-danger-400 text-xs mt-1 ml-1">{error}</Text>}
    </View>
  );
}

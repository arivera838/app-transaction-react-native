import React from 'react';
import { render, act } from '@testing-library/react-native';
import { AnimatedSplash } from './AnimatedSplash';

jest.useFakeTimers();

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  
  return {
    __esModule: true,
    useSharedValue: (val: any) => ({ value: val }),
    useAnimatedStyle: (cb: any) => cb(),
    withTiming: (val: any, config: any, callback: any) => {
      if (callback) {
        callback(true);
      }
      return val;
    },
    withDelay: (delay: any, anim: any) => anim,
    withRepeat: (anim: any) => anim,
    withSequence: (...anims: any[]) => anims[0],
    Easing: {
      out: (fn: any) => fn,
      exp: () => {},
      inOut: (fn: any) => fn,
      ease: () => {},
    },
    interpolate: (val: any) => val,
    Extrapolation: {
      CLAMP: 'clamp',
    },
    runOnJS: (fn: any) => fn,
    default: {
      View: Object.assign(
        ({ children, style, ...rest }: any) => <View style={style} {...rest}>{children}</View>,
        { displayName: 'Animated.View' }
      ),
      Text: Object.assign(
        ({ children, style, ...rest }: any) => <Text style={style} {...rest}>{children}</Text>,
        { displayName: 'Animated.Text' }
      ),
    },
  };
});

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return {
    LinearGradient: View,
  };
});

describe('AnimatedSplash component', () => {
  it('renders splash layout correctly and triggers onFinish after timeout', async () => {
    const mockOnFinish = jest.fn();
    const { getByText } = await render(<AnimatedSplash onFinish={mockOnFinish} />);

    expect(getByText('Premium Store')).toBeTruthy();
    expect(getByText('Fast & Secure Payments')).toBeTruthy();

    expect(mockOnFinish).not.toHaveBeenCalled();

    // Advance timers by 2800ms
    act(() => {
      jest.advanceTimersByTime(3300);
    });

    expect(mockOnFinish).toHaveBeenCalledTimes(1);
  });
});

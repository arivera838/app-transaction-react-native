import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { colors, typography } from '@presentation/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface AnimatedSplashProps {
  onFinish: () => void;
}

export function AnimatedSplash({ onFinish }: AnimatedSplashProps) {
  const card1Y = useSharedValue(height);
  const card2Y = useSharedValue(height);
  const card3Y = useSharedValue(height);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    // 1. Entrance animation (cards slide up from bottom)
    card1Y.value = withTiming(-20, { duration: 800, easing: Easing.out(Easing.exp) });
    card2Y.value = withDelay(150, withTiming(0, { duration: 800, easing: Easing.out(Easing.exp) }));
    card3Y.value = withDelay(300, withTiming(20, { duration: 800, easing: Easing.out(Easing.exp) }));

    // 2. Floating continuous rotation
    rotation.value = withRepeat(
      withSequence(
        withTiming(5, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-5, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // 3. Text fade in
    textOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));

    // 4. Fade out entire splash and trigger onFinish
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 500 }, (finished) => {
        if (finished) {
          runOnJS(onFinish)();
        }
      });
    }, 2800); // Display for ~2.8 seconds

    return () => clearTimeout(timer);
  }, [card1Y, card2Y, card3Y, rotation, textOpacity, opacity, onFinish]);

  const animatedCard1Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: card1Y.value },
      { rotate: `${rotation.value - 15}deg` },
      { scale: interpolate(card1Y.value, [height, -20], [0.5, 1], Extrapolation.CLAMP) }
    ],
    zIndex: 1,
  }));

  const animatedCard2Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: card2Y.value },
      { rotate: `${rotation.value}deg` },
      { scale: interpolate(card2Y.value, [height, 0], [0.6, 1.1], Extrapolation.CLAMP) }
    ],
    zIndex: 2,
  }));

  const animatedCard3Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: card3Y.value },
      { rotate: `${rotation.value + 15}deg` },
      { scale: interpolate(card3Y.value, [height, 20], [0.5, 1], Extrapolation.CLAMP) }
    ],
    zIndex: 3,
  }));

  const animatedOpacityStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [
      { translateY: interpolate(textOpacity.value, [0, 1], [20, 0]) }
    ]
  }));

  return (
    <Animated.View className="absolute inset-0 justify-center items-center z-[999]" style={animatedOpacityStyle}>
      <LinearGradient
        colors={['#020617', '#0F172A']}
        className="absolute inset-0"
      />
      
      <View className="w-[240px] h-[160px] justify-center items-center">
        <Animated.View className="absolute w-[240px] h-[150px] rounded-2xl border shadow-xl shadow-black/30 overflow-hidden border-accent-500 -top-5 -left-5" style={animatedCard1Style}>
          <LinearGradient
            colors={['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="absolute inset-0 opacity-90"
          />
        </Animated.View>

        <Animated.View className="absolute w-[240px] h-[150px] rounded-2xl border shadow-xl shadow-black/30 overflow-hidden border-primary-300 top-0 left-0" style={animatedCard2Style}>
          <LinearGradient
            colors={['#6366F1', '#4338CA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="absolute inset-0 opacity-90"
          />
          <View className="absolute top-5 left-5 w-10 h-[30px] rounded-md bg-white/30 border border-white/50" />
          <View className="absolute top-[25px] right-[25px] w-5 h-5 rounded-full border-2 border-white/40 border-dashed" />
        </Animated.View>

        <Animated.View className="absolute w-[240px] h-[150px] rounded-2xl border shadow-xl shadow-black/30 overflow-hidden border-neutral-500 top-5 left-5" style={animatedCard3Style}>
          <LinearGradient
            colors={['#334155', '#1E293B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="absolute inset-0 opacity-90"
          />
        </Animated.View>
      </View>

      <Animated.View className="absolute bottom-[100px] items-center" style={animatedTextStyle}>
        <Animated.Text className="text-3xl font-bold text-white mb-2">Premium Store</Animated.Text>
        <Animated.Text className="text-base text-primary-300 tracking-widest">Fast & Secure Payments</Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

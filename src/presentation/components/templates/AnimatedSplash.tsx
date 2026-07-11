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
    <Animated.View style={[styles.container, animatedOpacityStyle]}>
      <LinearGradient
        colors={[colors.neutral[950], colors.neutral[900]]}
        style={StyleSheet.absoluteFill}
      />
      
      <View style={styles.cardsContainer}>
        <Animated.View style={[styles.card, styles.card1, animatedCard1Style]}>
          <LinearGradient
            colors={[colors.accent[500], colors.accent[600]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          />
        </Animated.View>

        <Animated.View style={[styles.card, styles.card2, animatedCard2Style]}>
          <LinearGradient
            colors={[colors.primary[500], colors.primary[700]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          />
          <View style={styles.chip} />
          <View style={styles.contactless} />
        </Animated.View>

        <Animated.View style={[styles.card, styles.card3, animatedCard3Style]}>
          <LinearGradient
            colors={[colors.neutral[700], colors.neutral[800]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          />
        </Animated.View>
      </View>

      <Animated.View style={[styles.textContainer, animatedTextStyle]}>
        <Animated.Text style={styles.title}>Premium Store</Animated.Text>
        <Animated.Text style={styles.subtitle}>Fast & Secure Payments</Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  cardsContainer: {
    width: 240,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    position: 'absolute',
    width: 240,
    height: 150,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  cardGradient: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.9,
  },
  card1: {
    borderColor: colors.accent[500],
    top: -20,
    left: -20,
  },
  card2: {
    borderColor: colors.primary[300],
    top: 0,
    left: 0,
  },
  card3: {
    borderColor: colors.neutral[500],
    top: 20,
    left: 20,
  },
  chip: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  contactless: {
    position: 'absolute',
    top: 25,
    right: 25,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    borderStyle: 'dashed',
  },
  textContainer: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
  },
  title: {
    ...typography.h1,
    color: colors.neutral[0],
    marginBottom: 8,
  },
  subtitle: {
    ...typography.body,
    color: colors.primary[300],
    letterSpacing: 1,
  },
});

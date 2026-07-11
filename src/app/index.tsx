import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@presentation/components';
import { colors, typography, spacing } from '@presentation/theme';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.neutral[950], colors.neutral[900]]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Premium Store</Text>
          <Text style={styles.subtitle}>
            Discover our exclusive selection of high-quality products. Fast and secure checkout with Wompi.
          </Text>
        </View>

        <Button
          title="Start Shopping"
          size="lg"
          onPress={() => router.push('/(onboarding)/product')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'space-between',
    paddingBottom: spacing['6xl'],
  },
  header: {
    marginTop: spacing['6xl'],
  },
  title: {
    ...typography.h1,
    color: colors.neutral[0],
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.body,
    color: colors.neutral[400],
    lineHeight: 28,
  },
});

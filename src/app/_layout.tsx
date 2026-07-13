import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { store } from '@store/store';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../../global.css';

import { cssInterop } from 'nativewind';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';

export {
  ErrorBoundary,
} from 'expo-router';

cssInterop(LinearGradient, {
  className: 'style',
});
cssInterop(Image, {
  className: 'style',
});

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    // If we had custom fonts, we'd load them here
    // 'Inter': require('../assets/fonts/Inter-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(onboarding)" />
        </Stack>
      </Provider>
    </GestureHandlerRootView>
  );
}

import '../../global.css';
import { Stack } from 'expo-router';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { apiClient } from '../api/client';
import { MISSING_API_URL_MESSAGE } from '../constants';
import { SessionProvider } from '../features/auth/SessionProvider';
import { LaunchSplash } from '../features/splash/LaunchSplash';
import { holdNativeSplash } from '../features/splash/nativeSplash';

if (apiClient) {
  holdNativeSplash();
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        {apiClient ? (
          <SessionProvider>
            <Stack screenOptions={{ headerShown: false }} />
            <LaunchSplash />
          </SessionProvider>
        ) : (
          <SafeAreaView className="flex-1 p-4">
            <Text>{MISSING_API_URL_MESSAGE}</Text>
          </SafeAreaView>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

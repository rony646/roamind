import '../../global.css';
import { Stack } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { apiClient } from '../api/client';
import { MISSING_API_URL_MESSAGE } from '../constants';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {apiClient ? (
        <Stack screenOptions={{ headerShown: false }} />
      ) : (
        <SafeAreaView className="flex-1 p-4">
          <Text>{MISSING_API_URL_MESSAGE}</Text>
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

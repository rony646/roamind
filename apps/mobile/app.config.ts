import type { ExpoConfig } from 'expo/config';
import { COLORS } from './src/theme/colors';

const API_URL_ENV = 'EXPO_PUBLIC_API_URL';
const IOS_BUNDLE_IDENTIFIER = 'com.ronysilva.roamind';

const config: ExpoConfig = {
  name: 'Roamind',
  slug: 'roamind',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'roamind',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: IOS_BUNDLE_IDENTIFIER,
  },
  android: {
    adaptiveIcon: {
      backgroundColor: COLORS.surface,
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    bundler: 'metro',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: COLORS.background,
      },
    ],
    'expo-secure-store',
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiUrl: process.env[API_URL_ENV],
  },
};

export default config;

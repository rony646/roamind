import type { ExpoConfig } from 'expo/config';

const SPLASH_IMAGE_WIDTH = 76;
const SPLASH_BACKGROUND_COLOR = '#208AEF';
const ANDROID_ICON_BACKGROUND_COLOR = '#E6F4FE';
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
    icon: './assets/expo.icon',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: ANDROID_ICON_BACKGROUND_COLOR,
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
        backgroundColor: SPLASH_BACKGROUND_COLOR,
        image: './assets/images/splash-icon.png',
        imageWidth: SPLASH_IMAGE_WIDTH,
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

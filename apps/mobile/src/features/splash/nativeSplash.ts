import * as SplashScreen from 'expo-splash-screen';

function ignoreFailure(): void {
  return;
}

export function holdNativeSplash(): void {
  SplashScreen.preventAutoHideAsync().catch(ignoreFailure);
}

export function releaseNativeSplash(): void {
  SplashScreen.hideAsync().catch(ignoreFailure);
}

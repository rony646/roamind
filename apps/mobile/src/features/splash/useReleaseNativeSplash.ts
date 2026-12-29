import { useEffect } from 'react';
import { releaseNativeSplash } from './nativeSplash';

export function useReleaseNativeSplash(): void {
  useEffect(releaseNativeSplash, []);
}

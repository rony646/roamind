import Animated, { FadeOut, ReduceMotion } from 'react-native-reanimated';
import { useSession } from '../auth/useSession';
import { CHECKING } from '../auth/useSessionState';
import { easeOut } from '../../theme/easeOut';
import { MOTION_DURATION_MS } from '../../theme/motion';
import { SplashLogo } from './SplashLogo';
import { useMinimumSplash } from './useMinimumSplash';
import { useReleaseNativeSplash } from './useReleaseNativeSplash';

const exit = FadeOut.duration(MOTION_DURATION_MS).easing(easeOut).reduceMotion(ReduceMotion.System);

export function LaunchSplash() {
  const { status } = useSession();
  const holding = useMinimumSplash();
  useReleaseNativeSplash();

  if (status !== CHECKING && !holding) {
    return null;
  }

  return (
    <Animated.View
      exiting={exit}
      className="pointer-events-none absolute inset-0 items-center justify-center bg-background"
    >
      <SplashLogo />
    </Animated.View>
  );
}

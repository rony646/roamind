import { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Logo } from '../../components/ui/Logo';
import { TITLE } from '../../constants';
import { easeOut } from '../../theme/easeOut';
import { MOTION_DURATION_MS } from '../../theme/motion';

const HIDDEN = 0;
const SHOWN = 1;
const RING_TRAVEL = 12;

export function SplashLogo() {
  const progress = useSharedValue(HIDDEN);

  useEffect(() => {
    progress.set(
      withTiming(SHOWN, {
        duration: MOTION_DURATION_MS,
        easing: easeOut,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [progress]);

  const frameStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const leftRingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.get() - SHOWN) * RING_TRAVEL }],
  }));
  const rightRingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (SHOWN - progress.get()) * RING_TRAVEL }],
  }));

  return (
    <Animated.View className="items-center gap-3" style={frameStyle}>
      <Logo size="large" leftRingStyle={leftRingStyle} rightRingStyle={rightRingStyle} />
      <Text className="text-title font-bold tracking-tight text-text">{TITLE}</Text>
    </Animated.View>
  );
}

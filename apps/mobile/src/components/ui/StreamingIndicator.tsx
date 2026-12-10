import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { MOTION_DURATION_MS, MOTION_EASE_OUT } from '../../theme/motion';

const FULL_OPACITY = 1;
const DIMMED_OPACITY = 0.3;
const REPEAT_FOREVER = -1;
const REVERSE_EACH_CYCLE = true;

const { x1, y1, x2, y2 } = MOTION_EASE_OUT;
const easeOut = Easing.bezier(x1, y1, x2, y2);

export function StreamingIndicator() {
  const opacity = useSharedValue(FULL_OPACITY);

  useEffect(() => {
    opacity.set(
      withRepeat(
        withTiming(DIMMED_OPACITY, { duration: MOTION_DURATION_MS, easing: easeOut }),
        REPEAT_FOREVER,
        REVERSE_EACH_CYCLE,
      ),
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return <Animated.View style={animatedStyle} className="h-2 w-2 rounded-full bg-accent" />;
}

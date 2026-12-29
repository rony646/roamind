import type { ComponentProps } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

type LogoSize = 'regular' | 'large';

type LogoClassNames = {
  frame: string;
  leftRing: string;
  rightRing: string;
  dot: string;
};

type RingStyle = ComponentProps<typeof Animated.View>['style'];

const sizeClassNames: Record<LogoSize, LogoClassNames> = {
  regular: {
    frame: 'h-8 w-8 rounded-lg',
    leftRing: 'left-[7px] h-3 w-3',
    rightRing: 'right-[7px] h-3 w-3',
    dot: 'h-1 w-1',
  },
  large: {
    frame: 'h-20 w-20 rounded-2xl',
    leftRing: 'left-[18px] h-8 w-8 border-2',
    rightRing: 'right-[18px] h-8 w-8 border-2',
    dot: 'h-2 w-2',
  },
};

type LogoProps = {
  size?: LogoSize;
  leftRingStyle?: RingStyle;
  rightRingStyle?: RingStyle;
};

export function Logo({ size = 'regular', leftRingStyle, rightRingStyle }: LogoProps) {
  const classNames = sizeClassNames[size];

  return (
    <View
      className={`items-center justify-center border border-line bg-surface ${classNames.frame}`}
    >
      <Animated.View
        className={`absolute rounded-full border border-muted ${classNames.leftRing}`}
        style={leftRingStyle}
      />
      <Animated.View
        className={`absolute rounded-full border border-text ${classNames.rightRing}`}
        style={rightRingStyle}
      />
      <View className={`rounded-full bg-text ${classNames.dot}`} />
    </View>
  );
}

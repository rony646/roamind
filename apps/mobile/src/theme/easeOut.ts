import { Easing } from 'react-native-reanimated';
import { MOTION_EASE_OUT } from './motion';

const { x1, y1, x2, y2 } = MOTION_EASE_OUT;

export const easeOut = Easing.bezier(x1, y1, x2, y2);

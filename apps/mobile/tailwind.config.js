import { createRequire } from 'node:module';
import { CODE_COLORS, COLORS } from './src/theme/colors.js';
import { MOTION_DURATION_MS, MOTION_EASE_OUT } from './src/theme/motion.js';
import { FONT_SIZE, LINE_HEIGHT } from './src/theme/typography.js';

const require = createRequire(import.meta.url);

const { x1, y1, x2, y2 } = MOTION_EASE_OUT;

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: { ...COLORS, code: CODE_COLORS },
      fontSize: {
        title: `${FONT_SIZE.title}px`,
        body: [`${FONT_SIZE.body}px`, `${LINE_HEIGHT.body}px`],
        field: `${FONT_SIZE.body}px`,
        meta: `${FONT_SIZE.meta}px`,
      },
      transitionDuration: {
        theme: `${MOTION_DURATION_MS}ms`,
      },
      transitionTimingFunction: {
        theme: `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`,
      },
    },
  },
  plugins: [],
};

export default config;

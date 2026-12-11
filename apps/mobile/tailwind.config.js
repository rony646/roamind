import { createRequire } from 'node:module';
import { MOTION_DURATION_MS, MOTION_EASE_OUT } from './src/theme/motion.js';

const require = createRequire(import.meta.url);

const { x1, y1, x2, y2 } = MOTION_EASE_OUT;

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#0C0D0F',
        surface: '#16171A',
        text: '#F4F4F2',
        muted: '#9B9B96',
        line: '#2A2B30',
        accent: '#3D6E5D',
        danger: '#93000A',
      },
      fontSize: {
        title: '25px',
        body: ['16px', '26px'],
        field: '16px',
        meta: '13px',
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

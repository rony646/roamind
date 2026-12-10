import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const MOTION_DURATION_MS = 240;
const MOTION_EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';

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
        accent: '#FF4D00',
      },
      transitionDuration: {
        theme: `${MOTION_DURATION_MS}ms`,
      },
      transitionTimingFunction: {
        theme: MOTION_EASE_OUT,
      },
    },
  },
  plugins: [],
};

export default config;

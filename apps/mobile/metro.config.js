import { createRequire } from 'node:module';
import { getDefaultConfig } from 'expo/metro-config';

const require = createRequire(import.meta.url);
const { withNativeWind } = require('nativewind/metro');

const REM_IN_POINTS = 16;

const config = getDefaultConfig(import.meta.dirname);

export default withNativeWind(config, { input: './global.css', inlineRem: REM_IN_POINTS });

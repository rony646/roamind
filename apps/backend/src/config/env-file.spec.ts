import { describe, expect, it } from 'vitest';
import { DEFAULT_ENV_FILE, ENV_FILE_VARIABLE, envFilePath } from './env-file.js';

const PRODUCTION_ENV_FILE = '.env.production.local';

describe('envFilePath', () => {
  it('uses the development file by default', () => {
    expect(envFilePath({})).toBe(DEFAULT_ENV_FILE);
  });

  it('ignores a blank selection', () => {
    expect(envFilePath({ [ENV_FILE_VARIABLE]: '  ' })).toBe(DEFAULT_ENV_FILE);
  });

  it('uses the file that is asked for', () => {
    expect(envFilePath({ [ENV_FILE_VARIABLE]: PRODUCTION_ENV_FILE })).toBe(PRODUCTION_ENV_FILE);
  });
});

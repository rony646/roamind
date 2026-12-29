import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from 'drizzle-kit';
import { envFilePath } from './src/config/env-file.js';

const envFile = envFilePath();

const ENCODING = 'utf8';

if (existsSync(envFile)) {
  Object.assign(process.env, parseEnv(readFileSync(envFile, ENCODING)));
}

const connectionString = process.env.NEON_CONNECTION_STRING;

if (!connectionString) {
  throw new Error(`NEON_CONNECTION_STRING is required (env file: ${envFile})`);
}

console.info(`Database: ${new URL(connectionString).host} (env file: ${envFile})`);

export default defineConfig({
  schema: './src/database/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: connectionString,
  },
});

export const ENV_FILE_VARIABLE = 'ENV_FILE';
export const DEFAULT_ENV_FILE = '.env.local';

export function envFilePath(env: NodeJS.ProcessEnv = process.env): string {
  const selected = env[ENV_FILE_VARIABLE]?.trim();
  return selected ? selected : DEFAULT_ENV_FILE;
}

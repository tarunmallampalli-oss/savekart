const REQUIRED_ENV_VARS = [
  'DATABASE_URL',
  'CORS_ORIGIN',
  'REDIS_URL',
  'ADMIN_DEBUG_TOKEN',
] as const;

export function validateEnvironment(env: NodeJS.ProcessEnv = process.env): void {
  const missing = REQUIRED_ENV_VARS.filter((key) => !env[key]?.trim());

  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  }

  if (env.CORS_ORIGIN?.trim() === '*') {
    throw new Error('CORS_ORIGIN must not be a wildcard');
  }

  if (env.QUICKCOMMERCE_USE_REAL_API === 'true' && !env.QUICKCOMMERCE_API_KEY?.trim()) {
    throw new Error('QUICKCOMMERCE_API_KEY is required when QUICKCOMMERCE_USE_REAL_API=true');
  }
}

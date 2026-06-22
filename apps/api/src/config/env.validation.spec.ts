import { validateEnvironment } from './env.validation';

describe('validateEnvironment', () => {
  const baseEnv: NodeJS.ProcessEnv = {
    DATABASE_URL: 'postgresql://savekart:savekart@localhost:5432/savekart',
    CORS_ORIGIN: 'http://localhost:3000',
    REDIS_URL: 'redis://127.0.0.1:6379',
    ADMIN_DEBUG_TOKEN: 'test-admin-token',
    QUICKCOMMERCE_USE_REAL_API: 'false',
  };

  it('passes when required environment variables are present', () => {
    expect(() => validateEnvironment(baseEnv)).not.toThrow();
  });

  it('passes without REDIS_URL because Redis cache is optional', () => {
    const { REDIS_URL: _removed, ...envWithoutRedis } = baseEnv;

    expect(() => validateEnvironment(envWithoutRedis)).not.toThrow();
  });

  it('requires QUICKCOMMERCE_API_KEY when live API is enabled', () => {
    expect(() =>
      validateEnvironment({
        ...baseEnv,
        QUICKCOMMERCE_USE_REAL_API: 'true',
      }),
    ).toThrow('QUICKCOMMERCE_API_KEY is required when QUICKCOMMERCE_USE_REAL_API=true');
  });

  it('rejects wildcard CORS origins', () => {
    expect(() =>
      validateEnvironment({
        ...baseEnv,
        CORS_ORIGIN: '*',
      }),
    ).toThrow('CORS_ORIGIN must not be a wildcard');
  });

  it('reports missing required variables', () => {
    expect(() =>
      validateEnvironment({
        ...baseEnv,
        DATABASE_URL: '',
        ADMIN_DEBUG_TOKEN: undefined,
      }),
    ).toThrow('Missing required environment variable(s): DATABASE_URL, ADMIN_DEBUG_TOKEN');
  });
});

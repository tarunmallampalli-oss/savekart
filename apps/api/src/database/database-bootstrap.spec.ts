import { PrismaClient } from '@prisma/client';

import { runDatabaseBootstrap } from './database-bootstrap';
import { isProductsTableEmpty, seedDatabase } from './seed';

jest.mock('node:child_process', () => ({
  execSync: jest.fn(),
}));

jest.mock('./seed', () => ({
  isProductsTableEmpty: jest.fn(),
  seedDatabase: jest.fn(),
}));

jest.mock('@prisma/client', () => {
  const disconnect = jest.fn();
  return {
    PrismaClient: jest.fn().mockImplementation(() => ({
      $disconnect: disconnect,
    })),
  };
});

const { execSync } = jest.requireMock<{ execSync: jest.Mock }>('node:child_process');

describe('runDatabaseBootstrap', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.DATABASE_AUTO_MIGRATE;
    delete process.env.DATABASE_AUTO_SEED;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('runs migrations when DATABASE_AUTO_MIGRATE is true', async () => {
    process.env.DATABASE_AUTO_MIGRATE = 'true';

    await runDatabaseBootstrap();

    expect(execSync).toHaveBeenCalledWith(
      'npx prisma migrate deploy --schema=prisma/schema.prisma',
      expect.objectContaining({ cwd: process.cwd() }),
    );
  });

  it('seeds only when products table is empty', async () => {
    process.env.DATABASE_AUTO_SEED = 'true';
    jest.mocked(isProductsTableEmpty).mockResolvedValue(true);

    await runDatabaseBootstrap();

    expect(seedDatabase).toHaveBeenCalledTimes(1);
    expect(PrismaClient).toHaveBeenCalled();
  });

  it('skips seed when products already exist', async () => {
    process.env.DATABASE_AUTO_SEED = 'true';
    jest.mocked(isProductsTableEmpty).mockResolvedValue(false);

    await runDatabaseBootstrap();

    expect(seedDatabase).not.toHaveBeenCalled();
  });
});

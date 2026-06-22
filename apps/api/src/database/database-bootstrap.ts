import { execSync } from 'node:child_process';

import { PrismaClient } from '@prisma/client';

import { isProductsTableEmpty, seedDatabase } from './seed';

function isEnvFlagEnabled(value: string | undefined): boolean {
  return value === 'true';
}

export async function runDatabaseBootstrap(): Promise<void> {
  if (isEnvFlagEnabled(process.env.DATABASE_AUTO_MIGRATE)) {
    console.log('[Database] Running migrations');

    try {
      execSync('npx prisma migrate deploy --schema=prisma/schema.prisma', {
        cwd: process.cwd(),
        stdio: 'pipe',
        encoding: 'utf8',
      });
      console.log('[Database] Migrations complete');
    } catch (error) {
      const output =
        error instanceof Error && 'stdout' in error
          ? String((error as { stdout?: string }).stdout ?? error.message)
          : String(error);
      console.error('[Database] Migration failed:', output);
      throw error;
    }
  }

  if (isEnvFlagEnabled(process.env.DATABASE_AUTO_SEED)) {
    const prisma = new PrismaClient();

    try {
      if (await isProductsTableEmpty(prisma)) {
        console.log('[Database] Running seed');
        await seedDatabase(prisma);
        console.log('[Database] Seed complete');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[Database] Seed failed:', message);
      throw error;
    } finally {
      await prisma.$disconnect();
    }
  }
}

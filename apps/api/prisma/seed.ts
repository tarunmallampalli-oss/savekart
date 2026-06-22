import { PrismaClient } from '@prisma/client';

import { seedDatabase } from '../src/database/seed';

const prisma = new PrismaClient();

void seedDatabase(prisma)
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

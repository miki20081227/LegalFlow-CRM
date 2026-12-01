import { PrismaClient } from '@prisma/client';

// Singleton для Prisma Client (чтобы не создавать новое подключение при каждом запросе)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
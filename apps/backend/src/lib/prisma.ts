/**
 * Prisma Client Singleton.
 *
 * Instantiates a single PrismaClient and reuses it across the application.
 * In development, attaches the instance to `global` to prevent hot-reload from
 * creating multiple connections (Next.js / tsx watch pattern).
 */

import { PrismaClient } from '@prisma/client';
import { env } from '@/config/env';
import { logger } from '@/shared/utils/logger';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      env.NODE_ENV === 'development'
        ? [
            { emit: 'event', level: 'query' },
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ]
        : [
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ],
  });

if (env.NODE_ENV === 'development') {
  globalForPrisma.prisma = prisma;

  // Forward Prisma query events to Winston (dev only)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  (prisma as any).$on('query', (e: { query: string; duration: number }) => {
    logger.debug('Prisma Query', { query: e.query, duration: `${e.duration}ms` });
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
(prisma as any).$on('warn', (e: { message: string }) => {
  logger.warn('Prisma Warning', { message: e.message });
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
(prisma as any).$on('error', (e: { message: string }) => {
  logger.error('Prisma Error', { message: e.message });
});

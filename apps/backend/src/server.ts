/**
 * HTTP server bootstrap.
 *
 * Entry point for the backend service. Responsibilities:
 * - Create the Express application
 * - Connect to the database (verify Prisma connection)
 * - Start listening for HTTP requests
 * - Handle graceful shutdown on SIGTERM / SIGINT
 *
 * This file should contain NO business logic — it only wires together
 * the application and the HTTP server.
 */

import { createApp } from './app';
import { env } from '@/config/env';
import { logger } from '@/shared/utils/logger';
import { prisma } from '@/lib/prisma';

const app = createApp();

async function startServer(): Promise<void> {
  // Verify database connectivity before accepting traffic
  try {
    await prisma.$connect();
    logger.info('Database connection established');
  } catch (err) {
    logger.error('Failed to connect to the database', { error: err });
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Last-Mile Delivery API running`, {
      port: env.PORT,
      env: env.NODE_ENV,
      apiPrefix: env.API_PREFIX,
      docs: `http://localhost:${env.PORT}/api/docs`,
    });
  });

  // ── Graceful shutdown ─────────────────────────────────────────────────────
  function gracefulShutdown(signal: string): void {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    server.close(() => {
      void (async () => {
      logger.info('HTTP server closed');

      try {
        await prisma.$disconnect();
        logger.info('Database connection closed');
      } catch (err) {
        logger.error('Error disconnecting from database', { error: err });
      }

      process.exit(0);
      })();
    });

    // Force-kill if graceful shutdown takes too long (Railway / Render SLA)
    setTimeout(() => {
      logger.error('Graceful shutdown timeout — forcing exit');
      process.exit(1);
    }, 10_000);
  }

  process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => void gracefulShutdown('SIGINT'));

  // ── Unhandled rejections / exceptions ─────────────────────────────────────
  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection', { reason });
    // Do not exit — let the process continue and let the error handler deal with it
  });

  process.on('uncaughtException', (err: Error) => {
    logger.error('Uncaught Exception', { error: err.message, stack: err.stack });
    // Uncaught exceptions leave the process in an undefined state — must exit
    process.exit(1);
  });
}

void startServer();

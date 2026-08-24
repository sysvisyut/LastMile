/**
 * Express application factory.
 *
 * Creates and configures the Express app with all global middleware.
 * Separated from server.ts so the app can be imported in tests without
 * starting an HTTP server.
 *
 * Middleware order (critical — do not reorder without understanding implications):
 *   1. Security headers (helmet)
 *   2. CORS
 *   3. Request ID + structured logging
 *   4. Body parsing
 *   5. Compression
 *   6. API routes
 *   7. Swagger docs
 *   8. 404 handler (must be after routes)
 *   9. Global error handler (must be last)
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';

import { env } from '@/config/env';
import { requestLoggerMiddleware } from '@/shared/middleware/request-logger.middleware';
import { notFoundMiddleware } from '@/shared/middleware/not-found.middleware';
import { errorHandlerMiddleware } from '@/shared/middleware/error-handler.middleware';
import { swaggerSpec } from '@/swagger';
import { sendSuccess } from '@/shared/utils/response.util';

// Imports for routes
import { userRoutes } from '@/modules/users/user.routes';
import { zoneRoutes } from '@/modules/zones/zone.routes';
import { rateCardRoutes } from '@/modules/rate-cards/rate-card.routes';
import { adminAgentRoutes, deliveryAgentRoutes } from '@/modules/agents/agent.routes';

export function createApp(): express.Application {
  const app = express();

  // ── Security ──────────────────────────────────────────────────────────────
  app.use(helmet());

  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
      exposedHeaders: ['X-Request-ID'],
    }),
  );

  // ── Request lifecycle ─────────────────────────────────────────────────────
  app.use(requestLoggerMiddleware);

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // ── Compression ───────────────────────────────────────────────────────────
  app.use(compression());

  // ── Health check (unauthenticated, no rate limit) ─────────────────────────
  /**
   * @swagger
   * /health:
   *   get:
   *     summary: Health check
   *     description: Returns 200 OK when the server is running.
   *     tags: [Health]
   *     security: []
   *     responses:
   *       200:
   *         description: Server is healthy
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: OK
   *                 data:
   *                   type: object
   *                   properties:
   *                     status:
   *                       type: string
   *                       example: healthy
   *                     env:
   *                       type: string
   *                       example: development
   *                     timestamp:
   *                       type: string
   *                       format: date-time
   */
  app.get('/health', (_req, res) => {
    sendSuccess(res, { status: 'healthy', env: env.NODE_ENV, timestamp: new Date().toISOString() });
  });

  // ── API routes (versioned) ────────────────────────────────────────────────
  // Future phases will register module routers here, e.g.:
  //   app.use(`${env.API_PREFIX}/auth`, authRouter);
  //   app.use(`${env.API_PREFIX}/orders`, ordersRouter);

  app.use(`${env.API_PREFIX}/users`, userRoutes);
  app.use(`${env.API_PREFIX}/zones`, zoneRoutes);
  app.use(`${env.API_PREFIX}/rate-cards`, rateCardRoutes);
  app.use(`${env.API_PREFIX}/admin/agents`, adminAgentRoutes);
  app.use(`${env.API_PREFIX}/agent`, deliveryAgentRoutes);

  // ── Swagger UI ────────────────────────────────────────────────────────────
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: 'LastMile API Docs',
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'list',
        filter: true,
      },
    }),
  );

  // Expose raw OpenAPI JSON for tooling
  app.get('/api/docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // ── 404 ───────────────────────────────────────────────────────────────────
  app.use(notFoundMiddleware);

  // ── Global error handler (must be last) ───────────────────────────────────
  app.use(errorHandlerMiddleware);

  return app;
}

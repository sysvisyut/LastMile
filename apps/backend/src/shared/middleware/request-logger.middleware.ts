/**
 * Request logger middleware.
 *
 * Attaches a unique request ID to every incoming request and logs:
 * - method, path, status code, response time, user id
 *
 * Rules (from CONTEXT.md §9):
 * - Log: requestId, endpoint, method, response time, userId
 * - NEVER log: passwords, JWT tokens, secrets
 */

import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { logger } from '@/shared/utils/logger';

export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Attach unique request ID (propagate from upstream proxy if present)
  req.requestId = (req.headers['x-request-id'] as string | undefined) ?? randomUUID();
  res.setHeader('X-Request-ID', req.requestId);

  const start = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    const userId = req.user?.id ?? 'anonymous';

    logger.http('Request completed', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs,
      userId,
    });
  });

  next();
}

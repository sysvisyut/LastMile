/**
 * Global error handling middleware.
 *
 * This is the single, authoritative error handler for the entire application.
 * All errors (thrown from controllers, services, or async handlers) are
 * centralized here before a response is sent to the client.
 *
 * Rules (from CONTEXT.md §10):
 * - Never expose stack traces to clients
 * - Never expose internal implementation details
 * - Log the full error internally (with stack + requestId)
 * - Return proper HTTP status codes
 * - AppError subclasses are "operational" — return their status/message
 * - Unknown errors are masked as 500
 */

import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '@/shared/errors/app-error';
import { ValidationError } from '@/shared/errors/http-errors';
import { sendError } from '@/shared/utils/response.util';
import { logger } from '@/shared/utils/logger';

export function errorHandlerMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.requestId ?? 'unknown';

  // ── Zod validation errors ─────────────────────────────────────────────────
  if (err instanceof ZodError) {
    const validationErr = new ValidationError(
      'Validation failed',
      err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    );

    logger.warn('Validation error', {
      requestId,
      path: req.path,
      errors: validationErr.errors,
    });

    sendError(res, validationErr.message, validationErr.statusCode, validationErr.errors);
    return;
  }

  // ── Operational AppError subclasses ──────────────────────────────────────
  if (err instanceof AppError && err.isOperational) {
    const level = err.statusCode >= 500 ? 'error' : 'warn';

    logger[level]('Operational error', {
      requestId,
      code: err.code,
      statusCode: err.statusCode,
      message: err.message,
      path: req.path,
      ...(err.statusCode >= 500 ? { stack: err.stack } : {}),
    });

    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  // ── Unknown / programmer errors ───────────────────────────────────────────
  const unknownErr = err instanceof Error ? err : new Error(String(err));

  logger.error('Unexpected error', {
    requestId,
    message: unknownErr.message,
    stack: unknownErr.stack,
    path: req.path,
    method: req.method,
  });

  // Mask implementation details from clients
  sendError(res, 'An unexpected error occurred. Please try again later.', 500);
}

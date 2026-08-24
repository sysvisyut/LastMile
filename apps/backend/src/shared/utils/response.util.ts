/**
 * Response utility functions.
 *
 * All controllers must use these helpers to ensure a uniform API response
 * shape as specified in CONTEXT.md §6 and API_CONTRACT.md.
 *
 * Success:  { success: true,  message, data, meta? }
 * Error:    { success: false, message, errors? }
 */

import type { Response } from 'express';
import type { ApiError, PaginationMeta } from '@/shared/types/api.types';

/**
 * Send a successful response.
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
  meta?: PaginationMeta,
): void {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  });
}

/**
 * Send a created (201) response.
 */
export function sendCreated<T>(res: Response, data: T, message = 'Created successfully'): void {
  sendSuccess(res, data, message, 201);
}

/**
 * Send an error response.
 * Note: In most cases, prefer throwing an AppError subclass — the global
 * error handler will call this automatically.
 */
export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  errors?: ApiError[],
): void {
  res.status(statusCode).json({
    success: false,
    message,
    errors: errors ?? [],
  });
}

/**
 * 404 Not-Found middleware.
 *
 * Catches requests that fall through all registered routes and returns
 * a consistent 404 response instead of hanging the request.
 *
 * Must be registered AFTER all routes and BEFORE the error handler.
 */

import type { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '@/shared/errors/http-errors';

export function notFoundMiddleware(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route ${req.method} ${req.path}`));
}

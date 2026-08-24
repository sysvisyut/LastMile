/**
 * asyncHandler — wraps async Express route handlers to forward errors to `next`.
 *
 * Without this wrapper, uncaught promise rejections in async route handlers
 * would crash the process or silently hang the request.
 *
 * Usage:
 *   router.get('/resource', asyncHandler(async (req, res) => { ... }));
 */

import type { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export function asyncHandler(handler: AsyncRequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}

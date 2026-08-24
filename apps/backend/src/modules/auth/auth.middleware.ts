/**
 * Authentication middleware.
 *
 * Extracts the JWT access token from the Authorization header,
 * verifies it, and populates `req.user` for downstream handlers.
 *
 * Usage:
 *   router.get('/protected', authMiddleware, asyncHandler(controller));
 *
 * Rules (from CONTEXT.md §5):
 * - Every protected endpoint requires this middleware
 * - Never trust client role — always verify using JWT
 * - Token must be a Bearer token in the Authorization header
 */

import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from './jwt.util';
import { UnauthorizedError } from '@/shared/errors/http-errors';

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing or malformed Authorization header'));
    return;
  }

  const token = authHeader.slice(7); // Remove "Bearer " prefix

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Role-based authorization middleware factory.
 *
 * Must be used AFTER authMiddleware.
 *
 * Usage:
 *   router.get('/admin', authMiddleware, requireRoles('ADMIN'), asyncHandler(controller));
 *   router.get('/shared', authMiddleware, requireRoles('ADMIN', 'CUSTOMER'), asyncHandler(controller));
 */
import type { Role } from '@prisma/client';
import { ForbiddenError } from '@/shared/errors/http-errors';

export function requireRoles(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError());
      return;
    }

    next();
  };
}

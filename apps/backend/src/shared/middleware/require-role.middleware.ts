import type { Request, Response, NextFunction } from 'express';
import type { Role } from '@prisma/client';
import { UnauthorizedError, ForbiddenError } from '@/shared/errors/http-errors';

/**
 * Role-based authorization middleware factory.
 *
 * Must be used AFTER authMiddleware.
 *
 * Usage:
 *   router.get('/admin', authMiddleware, requireRoles('ADMIN'), asyncHandler(controller));
 *   router.get('/shared', authMiddleware, requireRoles('ADMIN', 'CUSTOMER'), asyncHandler(controller));
 */
export function requireRoles(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError('You do not have permission to perform this action'));
      return;
    }

    next();
  };
}

/**
 * Express Request type augmentation.
 *
 * Adds `user` to the Express Request object so controllers can safely
 * access the authenticated user without casting.
 */

import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** Populated by `authMiddleware` after JWT verification */
      user?: AuthenticatedUser;
      /** Unique request ID populated by requestLoggerMiddleware */
      requestId?: string;
    }
  }
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}

/**
 * JWT utility functions.
 *
 * Provides type-safe sign / verify / decode operations for access and refresh tokens.
 * The payload is minimal — only what is needed for authorization decisions.
 *
 * Rules:
 * - Never log JWT tokens (CONTEXT.md §9)
 * - Always verify using the correct secret for each token type
 * - Access tokens expire in 15 minutes (configurable via env)
 * - Refresh tokens expire in 7 days (configurable via env)
 */

import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '@/config/env';
import { UnauthorizedError } from '@/shared/errors/http-errors';

/** Payload embedded inside every JWT access token */
export interface AccessTokenPayload {
  sub: string; // userId
  email: string;
  role: Role;
  type: 'access';
}

/** Payload embedded inside every JWT refresh token */
export interface RefreshTokenPayload {
  sub: string; // userId
  type: 'refresh';
}

/**
 * Sign a new access token.
 */
export function signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
  // @ts-expect-error jsonwebtoken types expect specific literal strings for expiresIn but we validate this via Zod
  return jwt.sign({ ...payload, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: 'lastmile-api',
    audience: 'lastmile-client',
  });
}

/**
 * Sign a new refresh token.
 */
export function signRefreshToken(userId: string): string {
  // @ts-expect-error jsonwebtoken types expect specific literal strings for expiresIn but we validate this via Zod
  return jwt.sign({ sub: userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    issuer: 'lastmile-api',
    audience: 'lastmile-client',
  });
}

/**
 * Verify and decode an access token.
 * Throws UnauthorizedError on any verification failure.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: 'lastmile-api',
      audience: 'lastmile-client',
    }) as AccessTokenPayload;

    if (payload.type !== 'access') {
      throw new UnauthorizedError('Invalid token type');
    }

    return payload;
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;

    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Access token has expired');
    }

    throw new UnauthorizedError('Invalid or malformed access token');
  }
}

/**
 * Verify and decode a refresh token.
 * Throws UnauthorizedError on any verification failure.
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET, {
      issuer: 'lastmile-api',
      audience: 'lastmile-client',
    }) as RefreshTokenPayload;

    if (payload.type !== 'refresh') {
      throw new UnauthorizedError('Invalid token type');
    }

    return payload;
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;

    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Refresh token has expired. Please log in again.');
    }

    throw new UnauthorizedError('Invalid or malformed refresh token');
  }
}

/**
 * Decode a token without verifying the signature.
 * Use only for debugging — NEVER trust the decoded payload without verification.
 */
export function decodeToken(token: string): jwt.JwtPayload | null {
  const decoded = jwt.decode(token);
  if (!decoded || typeof decoded === 'string') return null;
  return decoded;
}

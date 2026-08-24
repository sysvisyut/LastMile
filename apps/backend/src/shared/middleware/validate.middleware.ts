/**
 * Zod validation middleware factory.
 *
 * Creates an Express middleware that validates request body, params, or query
 * against a Zod schema. Throws a ValidationError on failure which is handled
 * by the global error handler.
 *
 * Usage:
 *   router.post('/orders', validate({ body: createOrderSchema }), asyncHandler(controller));
 */

import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema, ZodTypeDef } from 'zod';
import { ValidationError } from '@/shared/errors/http-errors';

interface ValidationTargets<TBody, TParams, TQuery> {
  body?: ZodSchema<TBody, ZodTypeDef, unknown>;
  params?: ZodSchema<TParams, ZodTypeDef, unknown>;
  query?: ZodSchema<TQuery, ZodTypeDef, unknown>;
}

export function validate<TBody = unknown, TParams = unknown, TQuery = unknown>(
  schemas: ValidationTargets<TBody, TParams, TQuery>,
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const errors: Array<{ field: string; message: string }> = [];

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        errors.push(
          ...result.error.errors.map((e) => ({
            field: `body.${e.path.join('.')}`,
            message: e.message,
          })),
        );
      } else {
        req.body = result.data;
      }
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        errors.push(
          ...result.error.errors.map((e) => ({
            field: `params.${e.path.join('.')}`,
            message: e.message,
          })),
        );
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        errors.push(
          ...result.error.errors.map((e) => ({
            field: `query.${e.path.join('.')}`,
            message: e.message,
          })),
        );
      }
    }

    if (errors.length > 0) {
      next(new ValidationError('Validation failed', errors));
      return;
    }

    next();
  };
}

/**
 * HTTP-specific error subclasses.
 *
 * Every error class maps to an HTTP status code and a machine-readable code.
 * Use these instead of throwing generic errors throughout the application.
 *
 * HTTP status codes (from API_CONTRACT.md):
 *   400 — Bad Request (invalid input, malformed request)
 *   401 — Unauthorized (missing or invalid authentication)
 *   403 — Forbidden (authenticated but not authorized)
 *   404 — Not Found
 *   409 — Conflict (duplicate resource, state conflict)
 *   422 — Unprocessable Entity (business rule failure)
 *   500 — Internal Server Error
 */

import { AppError } from './app-error';

export class BadRequestError extends AppError {
  constructor(
    message = 'Bad Request',
    errors?: Array<{ field?: string; message: string }>,
  ) {
    super(message, 400, 'BAD_REQUEST', errors);
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Validation failed',
    errors?: Array<{ field?: string; message: string }>,
  ) {
    super(message, 400, 'VALIDATION_ERROR', errors);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

export class BusinessRuleError extends AppError {
  constructor(message: string) {
    super(message, 422, 'BUSINESS_RULE_VIOLATION');
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'An unexpected error occurred') {
    super(message, 500, 'INTERNAL_SERVER_ERROR');
  }
}

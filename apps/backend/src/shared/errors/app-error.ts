/**
 * AppError — base class for all application-thrown errors.
 *
 * Every intentional error must extend AppError so the global error handler
 * can distinguish operational errors (safe to return to client) from
 * unexpected programmer errors (must be masked as 500).
 */

export class AppError extends Error {
  /** HTTP status code to return */
  public readonly statusCode: number;

  /** Machine-readable error code (e.g. 'NOT_FOUND', 'VALIDATION_ERROR') */
  public readonly code: string;

  /** Whether this is a known, operational error (vs a programming mistake) */
  public readonly isOperational: boolean;

  /** Optional list of field-level validation errors */
  public readonly errors?: Array<{ field?: string; message: string }>;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    errors?: Array<{ field?: string; message: string }>,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    this.errors = errors;

    // Restore prototype chain (required when extending built-in Error in TS)
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

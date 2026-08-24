/**
 * Winston logger — structured JSON logging for production, pretty-printed for development.
 *
 * Logging rules (from CONTEXT.md §9):
 * - Log: request id, endpoint, method, response time, user id, errors (with stack + request id)
 * - NEVER log: passwords, JWT tokens, secrets, sensitive PII
 */

import { createLogger, format, transports } from 'winston';
import { env } from '@/config/env';

const { combine, timestamp, errors, json, colorize, printf } = format;

/** Human-readable format for local development */
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, ...meta }) => {
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${String(ts)} [${level}] ${String(message)}${metaStr}`;
  }),
);

/** Structured JSON format for production / log aggregators */
const prodFormat = combine(timestamp(), errors({ stack: true }), json());

export const logger = createLogger({
  level: env.LOG_LEVEL,
  format: env.NODE_ENV === 'production' ? prodFormat : devFormat,
  defaultMeta: { service: 'lastmile-backend' },
  transports: [
    new transports.Console(),
    ...(env.NODE_ENV === 'production'
      ? [
          new transports.File({ filename: 'logs/error.log', level: 'error' }),
          new transports.File({ filename: 'logs/combined.log' }),
        ]
      : []),
  ],
  // Do not exit on handled exceptions
  exitOnError: false,
});

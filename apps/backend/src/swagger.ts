/**
 * Swagger / OpenAPI configuration.
 *
 * Generates the OpenAPI 3.0 spec from JSDoc annotations on route files.
 * Served at GET /api/docs in all environments.
 *
 * API versioning: /api/v1 (from API_CONTRACT.md)
 */

import swaggerJsdoc from 'swagger-jsdoc';
import type { Options } from 'swagger-jsdoc';
import { env } from '@/config/env';

const options: Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Last-Mile Delivery Tracker API',
      version: '1.0.0',
      description:
        'Production-grade Last-Mile Delivery Tracker API. ' +
        'Supports order creation, agent assignment, real-time tracking, and role-based access control.',
      contact: {
        name: 'LastMile Engineering',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}${env.API_PREFIX}`,
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token (obtained from POST /auth/login)',
        },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object', nullable: true },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Orders', description: 'Order management' },
      { name: 'Tracking', description: 'Order tracking' },
      { name: 'Zones', description: 'Zone management (Admin)' },
      { name: 'Rate Cards', description: 'Rate card management (Admin)' },
      { name: 'Agents', description: 'Delivery agent management (Admin)' },
      { name: 'Customers', description: 'Customer management' },
    ],
  },
  // Glob pattern — collects @swagger annotations from all route files
  apis: ['./src/**/*.routes.ts', './src/**/*.controller.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

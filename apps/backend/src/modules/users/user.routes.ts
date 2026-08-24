import { Router } from 'express';
import { userController } from './user.controller';
import { authMiddleware } from '@/modules/auth/auth.middleware';
import { requireRoles } from '@/shared/middleware/require-role.middleware';
import { asyncHandler } from '@/shared/utils/async-handler.util';
import { Role } from '@prisma/client';

export const userRoutes: Router = Router();

// All user routes require authentication
userRoutes.use(authMiddleware);

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
userRoutes.get('/me', asyncHandler(userController.getMe.bind(userController)));

/**
 * @swagger
 * /api/v1/users/me:
 *   patch:
 *     summary: Update current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
userRoutes.patch(
  '/me',
  requireRoles(Role.CUSTOMER),
  asyncHandler(userController.updateMe.bind(userController)),
);

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: List all users (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [ADMIN, CUSTOMER, DELIVERY_AGENT]
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Success
 */
userRoutes.get(
  '/',
  requireRoles(Role.ADMIN),
  asyncHandler(userController.getUsers.bind(userController)),
);

/**
 * @swagger
 * /api/v1/users/{id}/status:
 *   patch:
 *     summary: Update user active status (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Status updated
 */
userRoutes.patch(
  '/:id/status',
  requireRoles(Role.ADMIN),
  asyncHandler(userController.updateUserStatus.bind(userController)),
);

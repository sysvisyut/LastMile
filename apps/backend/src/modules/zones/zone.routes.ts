import { Router } from 'express';
import { zoneController } from './zone.controller';
import { authMiddleware } from '@/modules/auth/auth.middleware';
import { requireRoles } from '@/shared/middleware/require-role.middleware';
import { asyncHandler } from '@/shared/utils/async-handler.util';
import { Role } from '@prisma/client';

export const zoneRoutes: Router = Router();

// All zone routes require authentication and ADMIN role
zoneRoutes.use(authMiddleware, requireRoles(Role.ADMIN));

zoneRoutes.post('/', asyncHandler(zoneController.createZone.bind(zoneController)));
zoneRoutes.get('/', asyncHandler(zoneController.getZones.bind(zoneController)));
zoneRoutes.get('/:id', asyncHandler(zoneController.getZone.bind(zoneController)));
zoneRoutes.patch('/:id', asyncHandler(zoneController.updateZone.bind(zoneController)));
zoneRoutes.delete('/:id', asyncHandler(zoneController.deleteZone.bind(zoneController)));

zoneRoutes.post('/:id/areas', asyncHandler(zoneController.assignAreas.bind(zoneController)));
zoneRoutes.delete(
  '/:id/areas/:areaId',
  asyncHandler(zoneController.removeArea.bind(zoneController)),
);

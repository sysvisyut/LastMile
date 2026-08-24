import { Router } from 'express';
import { agentController } from './agent.controller';
import { authMiddleware } from '@/modules/auth/auth.middleware';
import { requireRoles } from '@/shared/middleware/require-role.middleware';
import { asyncHandler } from '@/shared/utils/async-handler.util';
import { Role } from '@prisma/client';

export const adminAgentRoutes: Router = Router();
export const deliveryAgentRoutes: Router = Router();

// Admin endpoints
adminAgentRoutes.use(authMiddleware, requireRoles(Role.ADMIN));
adminAgentRoutes.post('/', asyncHandler(agentController.registerAgent.bind(agentController)));
adminAgentRoutes.get('/', asyncHandler(agentController.getAgents.bind(agentController)));
adminAgentRoutes.patch(
  '/:id/status',
  asyncHandler(agentController.updateAgentStatus.bind(agentController)),
);

// Agent endpoints
deliveryAgentRoutes.use(authMiddleware, requireRoles(Role.DELIVERY_AGENT));
deliveryAgentRoutes.get('/me', asyncHandler(agentController.getMyProfile.bind(agentController)));
deliveryAgentRoutes.patch(
  '/me/availability',
  asyncHandler(agentController.updateMyAvailability.bind(agentController)),
);
deliveryAgentRoutes.patch(
  '/me/location',
  asyncHandler(agentController.updateMyLocation.bind(agentController)),
);

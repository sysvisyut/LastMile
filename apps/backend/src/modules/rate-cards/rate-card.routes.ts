import { Router } from 'express';
import { rateCardController } from './rate-card.controller';
import { authMiddleware } from '@/modules/auth/auth.middleware';
import { requireRoles } from '@/shared/middleware/require-role.middleware';
import { asyncHandler } from '@/shared/utils/async-handler.util';
import { Role } from '@prisma/client';

export const rateCardRoutes: Router = Router();

// All rate card routes require authentication and ADMIN role
rateCardRoutes.use(authMiddleware, requireRoles(Role.ADMIN));

rateCardRoutes.post('/', asyncHandler(rateCardController.createRateCard.bind(rateCardController)));
rateCardRoutes.get('/', asyncHandler(rateCardController.getRateCards.bind(rateCardController)));
rateCardRoutes.get('/:id', asyncHandler(rateCardController.getRateCard.bind(rateCardController)));
rateCardRoutes.patch(
  '/:id',
  asyncHandler(rateCardController.updateRateCard.bind(rateCardController)),
);
rateCardRoutes.delete(
  '/:id',
  asyncHandler(rateCardController.deleteRateCard.bind(rateCardController)),
);

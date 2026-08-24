import type { Request, Response } from 'express';
import { rateCardService } from './rate-card.service';
import { sendSuccess, sendCreated } from '@/shared/utils/response.util';
import { CreateRateCardSchema, UpdateRateCardSchema } from './rate-card.dto';

export class RateCardController {
  async createRateCard(req: Request, res: Response) {
    const data = CreateRateCardSchema.parse(req.body);
    // User is attached by authMiddleware
    const createdById = (req as unknown as { user: { sub: string } }).user.sub;

    const rateCard = await rateCardService.createRateCard(createdById, data);
    sendCreated(res, rateCard, 'Rate card created successfully');
  }

  async getRateCards(_req: Request, res: Response) {
    const rateCards = await rateCardService.listRateCards();
    sendSuccess(res, rateCards);
  }

  async getRateCard(req: Request, res: Response) {
    const rateCard = await rateCardService.getRateCardById(req.params.id);
    sendSuccess(res, rateCard);
  }

  async updateRateCard(req: Request, res: Response) {
    const data = UpdateRateCardSchema.parse(req.body);
    const rateCard = await rateCardService.updateRateCard(req.params.id, data);
    sendSuccess(res, rateCard, 'Rate card updated successfully');
  }

  async deleteRateCard(req: Request, res: Response) {
    await rateCardService.deleteRateCard(req.params.id);
    sendSuccess(res, null, 'Rate card deleted successfully');
  }
}

export const rateCardController = new RateCardController();

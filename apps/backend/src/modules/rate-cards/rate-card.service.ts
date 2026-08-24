import { rateCardRepository } from './rate-card.repository';
import { ConflictError, NotFoundError, ValidationError } from '@/shared/errors/http-errors';
import type { CreateRateCardDto, UpdateRateCardDto, CreateRateCardRuleDto } from './rate-card.dto';

import type { OrderType, ZoneType } from '@prisma/client';

export class RateCardService {
  private validateRulesOverlap(rules: CreateRateCardRuleDto[]) {
    // Sort rules by minWeightKg
    const sorted = [...rules].sort((a, b) => a.minWeightKg - b.minWeightKg);

    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i].maxWeightKg > sorted[i + 1].minWeightKg) {
        throw new ValidationError('Rate card weight slabs must not overlap');
      }
    }
  }

  private async validateDateOverlap(data: {
    orderType: OrderType;
    zoneType: ZoneType;
    effectiveFrom: string;
    effectiveTo?: string;
    excludeId?: string;
  }) {
    const overlapping = await rateCardRepository.findActiveOverlapping(
      data.orderType,
      data.zoneType,
      new Date(data.effectiveFrom),
      data.effectiveTo ? new Date(data.effectiveTo) : undefined,
      data.excludeId,
    );

    if (overlapping.length > 0) {
      throw new ConflictError(
        'An active rate card already exists for this order type and zone type within the specified dates',
      );
    }
  }

  async createRateCard(createdById: string, data: CreateRateCardDto) {
    this.validateRulesOverlap(data.rules);

    if (data.isActive) {
      await this.validateDateOverlap({
        orderType: data.orderType,
        zoneType: data.zoneType,
        effectiveFrom: data.effectiveFrom,
        effectiveTo: data.effectiveTo,
      });
    }

    return rateCardRepository.createRateCard(createdById, data);
  }

  async getRateCardById(id: string) {
    const rateCard = await rateCardRepository.findById(id);
    if (!rateCard) {
      throw new NotFoundError('Rate card not found');
    }
    return rateCard;
  }

  async listRateCards() {
    return rateCardRepository.findAll();
  }

  async updateRateCard(id: string, data: UpdateRateCardDto) {
    const existing = await this.getRateCardById(id);

    if (data.rules) {
      this.validateRulesOverlap(data.rules);
    }

    const orderType = data.orderType ?? existing.orderType;
    const zoneType = data.zoneType ?? existing.zoneType;
    const effectiveFrom = data.effectiveFrom ?? existing.effectiveFrom.toISOString();

    let effectiveTo = data.effectiveTo;
    if (effectiveTo === undefined) {
      effectiveTo = existing.effectiveTo ? existing.effectiveTo.toISOString() : undefined;
    }

    const isActive = data.isActive ?? existing.isActive;

    if (isActive) {
      await this.validateDateOverlap({
        orderType,
        zoneType,
        effectiveFrom,
        effectiveTo,
        excludeId: id,
      });
    }

    return rateCardRepository.updateRateCard(id, data);
  }

  async deleteRateCard(id: string) {
    await this.getRateCardById(id);
    return rateCardRepository.softDelete(id);
  }
}

export const rateCardService = new RateCardService();

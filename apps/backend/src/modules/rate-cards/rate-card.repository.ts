import { prisma } from '@/lib/prisma';
import type { OrderType, ZoneType } from '@prisma/client';
import type { CreateRateCardDto, UpdateRateCardDto } from './rate-card.dto';

export class RateCardRepository {
  async createRateCard(createdById: string, data: CreateRateCardDto) {
    const { rules, ...rateCardData } = data;

    return prisma.rateCard.create({
      data: {
        ...rateCardData,
        createdById,
        rules: {
          create: rules,
        },
      },
      include: {
        rules: true,
      },
    });
  }

  async findById(id: string) {
    return prisma.rateCard.findUnique({
      where: { id },
      include: {
        rules: true,
      },
    });
  }

  async findAll() {
    return prisma.rateCard.findMany({
      include: {
        rules: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findActiveOverlapping(
    orderType: OrderType,
    zoneType: ZoneType,
    effectiveFrom: Date,
    effectiveTo?: Date | null,
    excludeId?: string,
  ) {
    return prisma.rateCard.findMany({
      where: {
        orderType,
        zoneType,
        isActive: true,
        id: excludeId ? { not: excludeId } : undefined,
        // Check for time overlap
        OR: effectiveTo
          ? [
              { effectiveFrom: { lt: effectiveTo }, effectiveTo: { gt: effectiveFrom } },
              { effectiveFrom: { lt: effectiveTo }, effectiveTo: null },
            ]
          : [{ effectiveTo: { gt: effectiveFrom } }, { effectiveTo: null }],
      },
    });
  }

  async updateRateCard(id: string, data: UpdateRateCardDto) {
    const { rules, ...rateCardData } = data;

    return prisma.$transaction(async (tx) => {
      if (rules) {
        // Replace all rules for simplicity when updating
        await tx.rateCardRule.deleteMany({
          where: { rateCardId: id },
        });
      }

      return tx.rateCard.update({
        where: { id },
        data: {
          ...rateCardData,
          ...(rules && { rules: { create: rules } }),
        },
        include: {
          rules: true,
        },
      });
    });
  }

  async softDelete(id: string) {
    return prisma.rateCard.update({
      where: { id },
      data: {
        isActive: false,
        effectiveTo: new Date(),
      },
    });
  }
}

export const rateCardRepository = new RateCardRepository();

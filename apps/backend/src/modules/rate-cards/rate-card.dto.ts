import { z } from 'zod';
import { OrderType, ZoneType, SurchargeBasis } from '@prisma/client';

export const CreateRateCardRuleSchema = z
  .object({
    minWeightKg: z.number().min(0),
    maxWeightKg: z.number().positive(),
    ratePerKg: z.number().min(0).optional(),
    flatRate: z.number().min(0).optional(),
  })
  .refine((data) => data.minWeightKg < data.maxWeightKg, {
    message: 'minWeightKg must be less than maxWeightKg',
    path: ['minWeightKg'],
  })
  .refine((data) => data.ratePerKg !== undefined || data.flatRate !== undefined, {
    message: 'Either ratePerKg or flatRate must be provided',
    path: ['ratePerKg'],
  });

export const CreateRateCardSchema = z.object({
  orderType: z.nativeEnum(OrderType),
  zoneType: z.nativeEnum(ZoneType),
  codSurchargeBasis: z.nativeEnum(SurchargeBasis),
  codSurchargeValue: z.number().min(0),
  isActive: z.boolean().default(true),
  effectiveFrom: z.string().datetime(),
  effectiveTo: z.string().datetime().optional(),
  rules: z.array(CreateRateCardRuleSchema).min(1, 'At least one pricing rule is required'),
});

export const UpdateRateCardSchema = CreateRateCardSchema.partial().extend({
  rules: z.array(CreateRateCardRuleSchema).min(1).optional(),
});

export type CreateRateCardRuleDto = z.infer<typeof CreateRateCardRuleSchema>;
export type CreateRateCardDto = z.infer<typeof CreateRateCardSchema>;
export type UpdateRateCardDto = z.infer<typeof UpdateRateCardSchema>;

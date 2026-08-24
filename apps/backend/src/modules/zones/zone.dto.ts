import { z } from 'zod';

export const CreateZoneSchema = z.object({
  name: z.string().min(2, 'Zone name must be at least 2 characters').max(100),
});

export const UpdateZoneSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  isActive: z.boolean().optional(),
});

const AreaSchema = z.object({
  name: z.string().min(2, 'Area name must be at least 2 characters'),
  postalCode: z.string().min(3, 'Postal code must be at least 3 characters').max(20),
});

export const AssignAreasSchema = z.object({
  areas: z.array(AreaSchema).min(1, 'At least one area must be provided'),
});

export type CreateZoneDto = z.infer<typeof CreateZoneSchema>;
export type UpdateZoneDto = z.infer<typeof UpdateZoneSchema>;
export type AreaDto = z.infer<typeof AreaSchema>;
export type AssignAreasDto = z.infer<typeof AssignAreasSchema>;

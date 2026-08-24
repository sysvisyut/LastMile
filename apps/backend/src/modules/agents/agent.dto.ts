import { z } from 'zod';
import { AgentAvailability } from '@prisma/client';

export const RegisterAgentSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  zoneId: z.string().uuid(),
  maxConcurrentAssignments: z.number().int().min(1).max(20).default(5),
});

export const UpdateAgentStatusSchema = z.object({
  isActive: z.boolean(),
});

export const UpdateAgentAvailabilitySchema = z.object({
  availability: z.nativeEnum(AgentAvailability),
});

export const UpdateAgentLocationSchema = z.object({
  currentLat: z.number().min(-90).max(90),
  currentLng: z.number().min(-180).max(180),
});

export type RegisterAgentDto = z.infer<typeof RegisterAgentSchema>;
export type UpdateAgentStatusDto = z.infer<typeof UpdateAgentStatusSchema>;
export type UpdateAgentAvailabilityDto = z.infer<typeof UpdateAgentAvailabilitySchema>;
export type UpdateAgentLocationDto = z.infer<typeof UpdateAgentLocationSchema>;

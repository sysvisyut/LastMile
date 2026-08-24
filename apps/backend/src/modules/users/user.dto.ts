import { z } from 'zod';
import { Role } from '@prisma/client';

export const UpdateProfileSchema = z
  .object({
    name: z.string().min(2).max(100).optional(),
    // For customers, they can update their name. Phone/email updates usually require verification
    // which is typically out of scope for a simple profile update, but we'll allow phone for now if they want.
    phone: z.string().min(10).max(15).optional(),
  })
  .strict();

export const UpdateUserStatusSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const UserQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  role: z.nativeEnum(Role).optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  search: z.string().optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
export type UpdateUserStatusDto = z.infer<typeof UpdateUserStatusSchema>;
export type UserQueryDto = z.infer<typeof UserQuerySchema>;

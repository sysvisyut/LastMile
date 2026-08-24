import type { Request, Response } from 'express';
import { userService } from './user.service';
import { sendSuccess } from '@/shared/utils/response.util';
import { UpdateProfileSchema, UpdateUserStatusSchema, UserQuerySchema } from './user.dto';

export class UserController {
  async getMe(req: Request, res: Response) {
    // req.user is guaranteed by authMiddleware
    const profile = await userService.getProfile(req.user!.id);
    sendSuccess(res, profile);
  }

  async updateMe(req: Request, res: Response) {
    const data = UpdateProfileSchema.parse(req.body as unknown);
    const updated = await userService.updateCustomerProfile(req.user!.id, data);
    sendSuccess(res, updated);
  }

  async getUsers(req: Request, res: Response) {
    const query = UserQuerySchema.parse(req.query);
    const result = await userService.listUsers(query);
    sendSuccess(res, result);
  }

  async updateUserStatus(req: Request, res: Response) {
    const { id: targetUserId } = req.params;
    const { isActive } = UpdateUserStatusSchema.parse(req.body as unknown);

    const updated = await userService.disableUser(req.user!.id, targetUserId, isActive);
    sendSuccess(res, updated, 'User status updated successfully');
  }
}

export const userController = new UserController();

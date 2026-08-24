import { userRepository } from './user.repository';
import { NotFoundError, ForbiddenError, ValidationError } from '@/shared/errors/http-errors';
import { Role } from '@prisma/client';
import type { UpdateProfileDto, UserQueryDto } from './user.dto';

export class UserService {
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }

    // Strip sensitive fields
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _hash, deletedAt: _del, ...safeUser } = user;
    return safeUser;
  }

  async updateCustomerProfile(userId: string, data: UpdateProfileDto) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.role !== Role.CUSTOMER) {
      throw new ForbiddenError('Only customers can update customer profiles via this endpoint');
    }

    if (Object.keys(data).length === 0) {
      throw new ValidationError('No valid fields provided for update');
    }

    const updated = await userRepository.updateCustomerProfile(userId, data);
    if (!updated) {
      throw new NotFoundError('Failed to update profile');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _hash, ...safeUser } = updated;
    return safeUser;
  }

  async listUsers(query: UserQueryDto) {
    return userRepository.findAll(query);
  }

  async disableUser(adminId: string, targetUserId: string, isActive: boolean) {
    if (adminId === targetUserId && !isActive) {
      throw new ForbiddenError('Admins cannot disable their own account');
    }

    const user = await userRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.isActive === isActive) {
      return { id: user.id, isActive: user.isActive, role: user.role, email: user.email };
    }

    return userRepository.updateStatus(targetUserId, isActive);
  }
}

export const userService = new UserService();

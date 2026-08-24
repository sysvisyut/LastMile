import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';
import type { UpdateProfileDto, UserQueryDto } from './user.dto';

export class UserRepository {
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: {
        customerProfile: true,
        agentProfile: true,
        adminProfile: true,
      },
    });
  }

  async findAll(query: UserQueryDto) {
    const { page, limit, role, isActive, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(role && { role }),
      ...(isActive !== undefined && { isActive }),
      ...(search && {
        OR: [{ email: { contains: search, mode: 'insensitive' } }, { phone: { contains: search } }],
      }),
    };

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          customerProfile: { select: { name: true } },
          agentProfile: { select: { name: true, zoneId: true, availability: true } },
          adminProfile: { select: { name: true } },
        },
      }),
    ]);

    return { total, users };
  }

  async updateCustomerProfile(userId: string, data: UpdateProfileDto) {
    return prisma.$transaction(async (tx) => {
      // Update User table fields if provided
      if (data.phone) {
        await tx.user.update({
          where: { id: userId },
          data: { phone: data.phone },
        });
      }

      // Update CustomerProfile fields if provided
      if (data.name) {
        await tx.customerProfile.update({
          where: { userId },
          data: { name: data.name },
        });
      }

      return tx.user.findUnique({
        where: { id: userId },
        include: { customerProfile: true },
      });
    });
  }

  async updateStatus(id: string, isActive: boolean) {
    return prisma.user.update({
      where: { id },
      data: { isActive },
      select: { id: true, isActive: true, role: true, email: true },
    });
  }
}

export const userRepository = new UserRepository();

import { prisma } from '@/lib/prisma';
import type { AgentProfile, User, Zone, AgentAvailability } from '@prisma/client';
import type {
  RegisterAgentDto,
  UpdateAgentStatusDto,
  UpdateAgentAvailabilityDto,
  UpdateAgentLocationDto,
} from './agent.dto';

type AgentProfileWithRelations = AgentProfile & {
  user: Pick<User, 'email' | 'phone' | 'isActive'>;
  zone: Pick<Zone, 'name'>;
};

export class AgentRepository {
  async createAgentProfile(data: RegisterAgentDto): Promise<AgentProfileWithRelations> {
    return prisma.agentProfile.create({
      data: {
        userId: data.userId,
        name: data.name,
        zoneId: data.zoneId,
        maxConcurrentAssignments: data.maxConcurrentAssignments,
      },
      include: {
        user: { select: { email: true, phone: true, isActive: true } },
        zone: { select: { name: true } },
      },
    });
  }

  async findByUserId(userId: string): Promise<AgentProfileWithRelations | null> {
    return prisma.agentProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { email: true, phone: true, isActive: true } },
        zone: { select: { name: true } },
      },
    });
  }

  async findAll(filters?: { zoneId?: string; isActive?: boolean; availability?: string }) {
    return prisma.agentProfile.findMany({
      where: {
        ...(filters?.zoneId && { zoneId: filters.zoneId }),
        ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
        ...(filters?.availability && { availability: filters.availability as AgentAvailability }),
      },
      include: {
        user: { select: { email: true, phone: true, isActive: true } },
        zone: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, data: UpdateAgentStatusDto) {
    return prisma.agentProfile.update({
      where: { id },
      data: { isActive: data.isActive },
      include: {
        user: { select: { email: true, phone: true, isActive: true } },
        zone: { select: { name: true } },
      },
    });
  }

  async updateAvailability(userId: string, data: UpdateAgentAvailabilityDto) {
    return prisma.agentProfile.update({
      where: { userId },
      data: { availability: data.availability },
      include: {
        user: { select: { email: true, phone: true, isActive: true } },
        zone: { select: { name: true } },
      },
    });
  }

  async updateLocation(userId: string, data: UpdateAgentLocationDto) {
    return prisma.agentProfile.update({
      where: { userId },
      data: {
        currentLat: data.currentLat,
        currentLng: data.currentLng,
        locationUpdatedAt: new Date(),
      },
      include: {
        user: { select: { email: true, phone: true, isActive: true } },
        zone: { select: { name: true } },
      },
    });
  }
}

export const agentRepository = new AgentRepository();

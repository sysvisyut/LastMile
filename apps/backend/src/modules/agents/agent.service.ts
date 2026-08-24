import { agentRepository } from './agent.repository';
import { userRepository } from '@/modules/users/user.repository';
import { zoneRepository } from '@/modules/zones/zone.repository';
import { ConflictError, NotFoundError, ForbiddenError } from '@/shared/errors/http-errors';
import { Role } from '@prisma/client';
import type {
  RegisterAgentDto,
  UpdateAgentStatusDto,
  UpdateAgentAvailabilityDto,
  UpdateAgentLocationDto,
} from './agent.dto';

export class AgentService {
  async registerAgent(data: RegisterAgentDto) {
    // Check if user exists and is a DELIVERY_AGENT
    const user = await userRepository.findById(data.userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    if (user.role !== Role.DELIVERY_AGENT) {
      throw new ForbiddenError('User does not have the DELIVERY_AGENT role');
    }

    // Check if agent profile already exists
    const existingProfile = await agentRepository.findByUserId(data.userId);
    if (existingProfile) {
      throw new ConflictError('Agent profile already exists for this user');
    }

    // Check if zone exists
    const zone = await zoneRepository.findById(data.zoneId);
    if (!zone || zone.deletedAt) {
      throw new NotFoundError('Zone not found');
    }

    return agentRepository.createAgentProfile(data);
  }

  async listAgents(query?: { zoneId?: string; isActive?: boolean; availability?: string }) {
    return agentRepository.findAll(query);
  }

  async updateAgentStatus(id: string, data: UpdateAgentStatusDto) {
    // We only need to check if it exists in the repository during update
    try {
      return await agentRepository.updateStatus(id, data);
    } catch {
      throw new NotFoundError('Agent profile not found');
    }
  }

  async getMyProfile(userId: string) {
    const profile = await agentRepository.findByUserId(userId);
    if (!profile) {
      throw new NotFoundError('Agent profile not found');
    }
    return profile;
  }

  async updateMyAvailability(userId: string, data: UpdateAgentAvailabilityDto) {
    const profile = await agentRepository.findByUserId(userId);
    if (!profile) {
      throw new NotFoundError('Agent profile not found');
    }
    if (!profile.isActive) {
      throw new ForbiddenError('Cannot update availability while account is inactive');
    }

    return agentRepository.updateAvailability(userId, data);
  }

  async updateMyLocation(userId: string, data: UpdateAgentLocationDto) {
    const profile = await agentRepository.findByUserId(userId);
    if (!profile) {
      throw new NotFoundError('Agent profile not found');
    }
    if (!profile.isActive) {
      throw new ForbiddenError('Cannot update location while account is inactive');
    }

    return agentRepository.updateLocation(userId, data);
  }
}

export const agentService = new AgentService();

import type { Request, Response } from 'express';
import { agentService } from './agent.service';
import { sendSuccess, sendCreated } from '@/shared/utils/response.util';
import {
  RegisterAgentSchema,
  UpdateAgentStatusSchema,
  UpdateAgentAvailabilitySchema,
  UpdateAgentLocationSchema,
} from './agent.dto';

export class AgentController {
  // Admin endpoints
  async registerAgent(req: Request, res: Response) {
    const data = RegisterAgentSchema.parse(req.body);
    const agent = await agentService.registerAgent(data);
    sendCreated(res, agent, 'Agent registered successfully');
  }

  async getAgents(req: Request, res: Response) {
    const agents = await agentService.listAgents(req.query);
    sendSuccess(res, agents);
  }

  async updateAgentStatus(req: Request, res: Response) {
    const data = UpdateAgentStatusSchema.parse(req.body);
    const agent = await agentService.updateAgentStatus(req.params.id, data);
    sendSuccess(res, agent, 'Agent status updated successfully');
  }

  // Agent endpoints
  async getMyProfile(req: Request, res: Response) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
    const userId = (req as any).user.sub as string;
    const profile = await agentService.getMyProfile(userId);
    sendSuccess(res, profile);
  }

  async updateMyAvailability(req: Request, res: Response) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
    const userId = (req as any).user.sub as string;
    const data = UpdateAgentAvailabilitySchema.parse(req.body);
    const profile = await agentService.updateMyAvailability(userId, data);
    sendSuccess(res, profile, 'Availability updated successfully');
  }

  async updateMyLocation(req: Request, res: Response) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
    const userId = (req as any).user.sub as string;
    const data = UpdateAgentLocationSchema.parse(req.body);
    const profile = await agentService.updateMyLocation(userId, data);
    sendSuccess(res, profile, 'Location updated successfully');
  }
}

export const agentController = new AgentController();

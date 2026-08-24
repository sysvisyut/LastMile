import { apiClient as api } from '@/lib/axios';
import type { UserProfile } from './users.service';
import type { Zone } from './zones.service';

export type AgentAvailability = 'AVAILABLE' | 'UNAVAILABLE';

export interface AgentProfile {
  id: string;
  userId: string;
  name: string;
  zoneId: string;
  availability: AgentAvailability;
  isActive: boolean;
  currentLat?: number;
  currentLng?: number;
  locationUpdatedAt?: string;
  maxConcurrentAssignments: number;
  createdAt: string;
  updatedAt: string;
  user?: Pick<UserProfile, 'email' | 'phone' | 'isActive'>;
  zone?: Pick<Zone, 'name'>;
}

export interface RegisterAgentPayload {
  userId: string;
  name: string;
  zoneId: string;
  maxConcurrentAssignments?: number;
}

export const adminAgentsService = {
  getAgents: async (filters?: { zoneId?: string; isActive?: boolean }): Promise<AgentProfile[]> => {
    const res = await api.get('/admin/agents', { params: filters });
    return res.data.data;
  },

  registerAgent: async (data: RegisterAgentPayload): Promise<AgentProfile> => {
    const res = await api.post('/admin/agents', data);
    return res.data.data;
  },

  updateAgentStatus: async (id: string, isActive: boolean): Promise<AgentProfile> => {
    const res = await api.patch(`/admin/agents/${id}/status`, { isActive });
    return res.data.data;
  },
};

export const agentSelfService = {
  getMyProfile: async (): Promise<AgentProfile> => {
    const res = await api.get('/agent/me');
    return res.data.data;
  },

  updateMyAvailability: async (availability: AgentAvailability): Promise<AgentProfile> => {
    const res = await api.patch('/agent/me/availability', { availability });
    return res.data.data;
  },

  updateMyLocation: async (currentLat: number, currentLng: number): Promise<AgentProfile> => {
    const res = await api.patch('/agent/me/location', { currentLat, currentLng });
    return res.data.data;
  },
};

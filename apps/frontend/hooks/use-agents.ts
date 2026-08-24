import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  adminAgentsService,
  agentSelfService,
  type RegisterAgentPayload,
  type AgentAvailability,
} from '@/services/agents.service';

// Admin Hooks
export const useAdminAgents = (filters?: { zoneId?: string; isActive?: boolean }) => {
  return useQuery({
    queryKey: ['admin-agents', filters],
    queryFn: () => adminAgentsService.getAgents(filters),
  });
};

export const useRegisterAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RegisterAgentPayload) => adminAgentsService.registerAgent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agents'] });
    },
  });
};

export const useUpdateAgentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminAgentsService.updateAgentStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agents'] });
    },
  });
};

// Delivery Agent Hooks
export const useMyAgentProfile = () => {
  return useQuery({
    queryKey: ['agent-me'],
    queryFn: () => agentSelfService.getMyProfile(),
  });
};

export const useUpdateMyAvailability = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (availability: AgentAvailability) =>
      agentSelfService.updateMyAvailability(availability),
    onSuccess: (data) => {
      queryClient.setQueryData(['agent-me'], data);
    },
  });
};

export const useUpdateMyLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lat, lng }: { lat: number; lng: number }) =>
      agentSelfService.updateMyLocation(lat, lng),
    onSuccess: (data) => {
      queryClient.setQueryData(['agent-me'], data);
    },
  });
};

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  zonesService,
  type CreateZonePayload,
  type UpdateZonePayload,
  type AssignAreasPayload,
} from '@/services/zones.service';

export const useZones = () => {
  return useQuery({
    queryKey: ['zones'],
    queryFn: () => zonesService.getZones(),
  });
};

export const useZone = (id: string) => {
  return useQuery({
    queryKey: ['zones', id],
    queryFn: () => zonesService.getZone(id),
    enabled: !!id,
  });
};

export const useCreateZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateZonePayload) => zonesService.createZone(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zones'] });
    },
  });
};

export const useUpdateZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateZonePayload }) =>
      zonesService.updateZone(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['zones'] });
      queryClient.invalidateQueries({ queryKey: ['zones', id] });
    },
  });
};

export const useDeleteZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => zonesService.deleteZone(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zones'] });
    },
  });
};

export const useAssignAreas = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AssignAreasPayload }) =>
      zonesService.assignAreas(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['zones'] });
      queryClient.invalidateQueries({ queryKey: ['zones', id] });
    },
  });
};

export const useRemoveArea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ zoneId, areaId }: { zoneId: string; areaId: string }) =>
      zonesService.removeArea(zoneId, areaId),
    onSuccess: (_, { zoneId }) => {
      queryClient.invalidateQueries({ queryKey: ['zones'] });
      queryClient.invalidateQueries({ queryKey: ['zones', zoneId] });
    },
  });
};

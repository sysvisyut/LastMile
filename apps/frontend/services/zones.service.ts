import { apiClient as api } from '@/lib/axios';

export interface Area {
  id: string;
  name: string;
  postalCode: string;
  zoneId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Zone {
  id: string;
  name: string;
  isActive: boolean;
  areas: Area[];
  _count?: {
    agents: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateZonePayload {
  name: string;
}

export interface UpdateZonePayload {
  name?: string;
  isActive?: boolean;
}

export interface AssignAreasPayload {
  areas: Array<{ name: string; postalCode: string }>;
}

export const zonesService = {
  getZones: async (): Promise<Zone[]> => {
    const res = await api.get('/zones');
    return res.data.data;
  },

  getZone: async (id: string): Promise<Zone> => {
    const res = await api.get(`/zones/${id}`);
    return res.data.data;
  },

  createZone: async (data: CreateZonePayload): Promise<Zone> => {
    const res = await api.post('/zones', data);
    return res.data.data;
  },

  updateZone: async (id: string, data: UpdateZonePayload): Promise<Zone> => {
    const res = await api.patch(`/zones/${id}`, data);
    return res.data.data;
  },

  deleteZone: async (id: string): Promise<void> => {
    await api.delete(`/zones/${id}`);
  },

  assignAreas: async (id: string, data: AssignAreasPayload): Promise<Zone> => {
    const res = await api.post(`/zones/${id}/areas`, data);
    return res.data.data;
  },

  removeArea: async (zoneId: string, areaId: string): Promise<Zone> => {
    const res = await api.delete(`/zones/${zoneId}/areas/${areaId}`);
    return res.data.data;
  },
};

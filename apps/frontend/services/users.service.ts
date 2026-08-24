import { apiClient as api } from '@/lib/axios';

export interface UserProfile {
  id: string;
  email: string;
  phone: string;
  role: 'ADMIN' | 'CUSTOMER' | 'DELIVERY_AGENT';
  isActive: boolean;
  customerProfile?: { name: string };
  agentProfile?: { name: string; zoneId: string; availability: string };
  adminProfile?: { name: string };
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
}

export interface UserQuery {
  page?: number;
  limit?: number;
  role?: string;
  isActive?: boolean;
  search?: string;
}

export interface UsersResponse {
  total: number;
  users: UserProfile[];
}

export const usersService = {
  getProfile: async (): Promise<UserProfile> => {
    const res = await api.get('/users/me');
    return res.data.data;
  },

  updateProfile: async (data: UpdateProfilePayload): Promise<UserProfile> => {
    const res = await api.patch('/users/me', data);
    return res.data.data;
  },

  getUsers: async (query?: UserQuery): Promise<UsersResponse> => {
    const res = await api.get('/users', { params: query });
    return res.data.data;
  },

  updateUserStatus: async (id: string, isActive: boolean): Promise<UserProfile> => {
    const res = await api.patch(`/users/${id}/status`, { isActive });
    return res.data.data;
  },
};

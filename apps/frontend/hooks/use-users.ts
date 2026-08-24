import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersService, type UpdateProfilePayload, type UserQuery } from '@/services/users.service';

export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => usersService.getProfile(),
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProfilePayload) => usersService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};

export const useUsers = (query?: UserQuery) => {
  return useQuery({
    queryKey: ['users', query],
    queryFn: () => usersService.getUsers(query),
  });
};

export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersService.updateUserStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

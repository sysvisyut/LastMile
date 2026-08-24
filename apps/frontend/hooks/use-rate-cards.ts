import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  rateCardsService,
  type CreateRateCardPayload,
  type UpdateRateCardPayload,
} from '@/services/rate-cards.service';

export const useRateCards = () => {
  return useQuery({
    queryKey: ['rate-cards'],
    queryFn: () => rateCardsService.getRateCards(),
  });
};

export const useRateCard = (id: string) => {
  return useQuery({
    queryKey: ['rate-cards', id],
    queryFn: () => rateCardsService.getRateCard(id),
    enabled: !!id,
  });
};

export const useCreateRateCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRateCardPayload) => rateCardsService.createRateCard(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rate-cards'] });
    },
  });
};

export const useUpdateRateCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRateCardPayload }) =>
      rateCardsService.updateRateCard(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['rate-cards'] });
      queryClient.invalidateQueries({ queryKey: ['rate-cards', id] });
    },
  });
};

export const useDeleteRateCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rateCardsService.deleteRateCard(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rate-cards'] });
    },
  });
};

import { apiClient as api } from '@/lib/axios';

export type OrderType = 'B2B' | 'B2C';
export type ZoneType = 'INTRA' | 'INTER';
export type SurchargeBasis = 'FLAT' | 'PERCENT';

export interface RateCardRule {
  id: string;
  rateCardId: string;
  minWeightKg: number;
  maxWeightKg: number;
  ratePerKg?: number;
  flatRate?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RateCard {
  id: string;
  orderType: OrderType;
  zoneType: ZoneType;
  codSurchargeBasis: SurchargeBasis;
  codSurchargeValue: number;
  isActive: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  rules: RateCardRule[];
}

export interface CreateRateCardRulePayload {
  minWeightKg: number;
  maxWeightKg: number;
  ratePerKg?: number;
  flatRate?: number;
}

export interface CreateRateCardPayload {
  orderType: OrderType;
  zoneType: ZoneType;
  codSurchargeBasis: SurchargeBasis;
  codSurchargeValue: number;
  isActive?: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  rules: CreateRateCardRulePayload[];
}

export interface UpdateRateCardPayload {
  orderType?: OrderType;
  zoneType?: ZoneType;
  codSurchargeBasis?: SurchargeBasis;
  codSurchargeValue?: number;
  isActive?: boolean;
  effectiveFrom?: string;
  effectiveTo?: string;
  rules?: CreateRateCardRulePayload[];
}

export const rateCardsService = {
  getRateCards: async (): Promise<RateCard[]> => {
    const res = await api.get('/rate-cards');
    return res.data.data;
  },

  getRateCard: async (id: string): Promise<RateCard> => {
    const res = await api.get(`/rate-cards/${id}`);
    return res.data.data;
  },

  createRateCard: async (data: CreateRateCardPayload): Promise<RateCard> => {
    const res = await api.post('/rate-cards', data);
    return res.data.data;
  },

  updateRateCard: async (id: string, data: UpdateRateCardPayload): Promise<RateCard> => {
    const res = await api.patch(`/rate-cards/${id}`, data);
    return res.data.data;
  },

  deleteRateCard: async (id: string): Promise<void> => {
    await api.delete(`/rate-cards/${id}`);
  },
};

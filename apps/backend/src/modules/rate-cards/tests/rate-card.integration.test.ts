/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '@/app';
import { signAccessToken } from '@/modules/auth/jwt.util';
import { Role } from '@prisma/client';
import { rateCardRepository } from '@/modules/rate-cards/rate-card.repository';

// Mock the repository
vi.mock('@/modules/rate-cards/rate-card.repository', () => ({
  rateCardRepository: {
    createRateCard: vi.fn(),
    findById: vi.fn(),
    findAll: vi.fn(),
    findActiveOverlapping: vi.fn(),
    updateRateCard: vi.fn(),
    softDelete: vi.fn(),
  },
}));

describe('Rate Card Management API (Integration)', () => {
  const app = createApp();
  const adminId = 'admin-id';
  const customerId = 'customer-id';
  let adminToken: string;
  let customerToken: string;

  beforeAll(() => {
    adminToken = signAccessToken({ sub: adminId, email: 'admin@test.com', role: Role.ADMIN });
    customerToken = signAccessToken({
      sub: customerId,
      email: 'customer@test.com',
      role: Role.CUSTOMER,
    });
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  describe('POST /api/v1/rate-cards', () => {
    const validRateCardPayload = {
      orderType: 'B2B',
      zoneType: 'INTRA',
      codSurchargeBasis: 'FLAT',
      codSurchargeValue: 50,
      effectiveFrom: new Date().toISOString(),
      rules: [
        { minWeightKg: 0, maxWeightKg: 5, flatRate: 100 },
        { minWeightKg: 5, maxWeightKg: 10, flatRate: 150 },
      ],
    };

    it('should create a rate card when valid data is provided', async () => {
      vi.mocked(rateCardRepository.findActiveOverlapping).mockResolvedValueOnce([]);
      vi.mocked(rateCardRepository.createRateCard).mockResolvedValueOnce({
        id: 'rc-1',
        ...validRateCardPayload,
      } as any);

      const res = await request(app)
        .post('/api/v1/rate-cards')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validRateCardPayload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('rc-1');
    });

    it('should block non-admin users', async () => {
      const res = await request(app)
        .post('/api/v1/rate-cards')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(validRateCardPayload);

      expect(res.status).toBe(403);
    });

    it('should reject overlapping weight slabs', async () => {
      const invalidPayload = {
        ...validRateCardPayload,
        rules: [
          { minWeightKg: 0, maxWeightKg: 5, flatRate: 100 },
          { minWeightKg: 4, maxWeightKg: 10, flatRate: 150 }, // Overlaps [0, 5)
        ],
      };

      const res = await request(app)
        .post('/api/v1/rate-cards')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidPayload);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/weight slabs must not overlap/i);
    });

    it('should reject if an overlapping active rate card exists', async () => {
      vi.mocked(rateCardRepository.findActiveOverlapping).mockResolvedValueOnce([
        { id: 'existing-rc' },
      ] as any);

      const res = await request(app)
        .post('/api/v1/rate-cards')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validRateCardPayload);

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/active rate card already exists/i);
    });
  });

  describe('PATCH /api/v1/rate-cards/:id', () => {
    it('should successfully update a rate card', async () => {
      vi.mocked(rateCardRepository.findById).mockResolvedValueOnce({
        id: 'rc-1',
        orderType: 'B2B',
        zoneType: 'INTRA',
        isActive: true,
        effectiveFrom: new Date(),
      } as any);

      vi.mocked(rateCardRepository.findActiveOverlapping).mockResolvedValueOnce([]);

      vi.mocked(rateCardRepository.updateRateCard).mockResolvedValueOnce({
        id: 'rc-1',
        codSurchargeValue: 75,
      } as any);

      const res = await request(app)
        .patch('/api/v1/rate-cards/rc-1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ codSurchargeValue: 75 });

      expect(res.status).toBe(200);
      expect(res.body.data.codSurchargeValue).toBe(75);
    });
  });

  describe('DELETE /api/v1/rate-cards/:id', () => {
    it('should successfully soft delete a rate card', async () => {
      vi.mocked(rateCardRepository.findById).mockResolvedValueOnce({ id: 'rc-1' } as any);
      vi.mocked(rateCardRepository.softDelete).mockResolvedValueOnce({
        id: 'rc-1',
        isActive: false,
      } as any);

      const res = await request(app)
        .delete('/api/v1/rate-cards/rc-1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted successfully/i);
    });
  });
});

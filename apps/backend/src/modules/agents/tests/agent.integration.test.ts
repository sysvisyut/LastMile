/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '@/app';
import { signAccessToken } from '@/modules/auth/jwt.util';
import { Role } from '@prisma/client';
import { agentRepository } from '@/modules/agents/agent.repository';
import { userRepository } from '@/modules/users/user.repository';
import { zoneRepository } from '@/modules/zones/zone.repository';

vi.mock('@/modules/agents/agent.repository', () => ({
  agentRepository: {
    createAgentProfile: vi.fn(),
    findByUserId: vi.fn(),
    findAll: vi.fn(),
    updateStatus: vi.fn(),
    updateAvailability: vi.fn(),
    updateLocation: vi.fn(),
  },
}));

vi.mock('@/modules/users/user.repository', () => ({
  userRepository: {
    findById: vi.fn(),
  },
}));

vi.mock('@/modules/zones/zone.repository', () => ({
  zoneRepository: {
    findById: vi.fn(),
  },
}));

describe('Delivery Agent API (Integration)', () => {
  const app = createApp();
  const adminId = 'd290f1ee-6c54-4b01-90e6-d701748f0851';
  const agentId = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
  const customerId = 'c02b3393-20e3-4674-bf74-06d203cf38b1';

  let adminToken: string;
  let agentToken: string;
  let customerToken: string;

  beforeAll(() => {
    adminToken = signAccessToken({ sub: adminId, email: 'admin@test.com', role: Role.ADMIN });
    agentToken = signAccessToken({
      sub: agentId,
      email: 'agent@test.com',
      role: Role.DELIVERY_AGENT,
    });
    customerToken = signAccessToken({
      sub: customerId,
      email: 'customer@test.com',
      role: Role.CUSTOMER,
    });
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  describe('Admin: POST /api/v1/admin/agents', () => {
    const payload = {
      userId: agentId,
      name: 'Agent Smith',
      zoneId: 'e290f1ee-6c54-4b01-90e6-d701748f0851',
      maxConcurrentAssignments: 5,
    };

    it('should reject non-admin users', async () => {
      const res = await request(app)
        .post('/api/v1/admin/agents')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(payload);

      expect(res.status).toBe(403);
    });

    it('should reject if the user is not a DELIVERY_AGENT role', async () => {
      vi.mocked(userRepository.findById).mockResolvedValueOnce({
        id: agentId,
        role: Role.CUSTOMER,
      } as any);

      const res = await request(app)
        .post('/api/v1/admin/agents')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/does not have the DELIVERY_AGENT role/i);
    });

    it('should successfully register an agent', async () => {
      vi.mocked(userRepository.findById).mockResolvedValueOnce({
        id: agentId,
        role: Role.DELIVERY_AGENT,
      } as any);
      vi.mocked(agentRepository.findByUserId).mockResolvedValueOnce(null);
      vi.mocked(zoneRepository.findById).mockResolvedValueOnce({
        id: 'e290f1ee-6c54-4b01-90e6-d701748f0851',
      } as any);
      vi.mocked(agentRepository.createAgentProfile).mockResolvedValueOnce({
        id: 'prof-1',
        ...payload,
      } as any);

      const res = await request(app)
        .post('/api/v1/admin/agents')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('prof-1');
    });
  });

  describe('Agent: PATCH /api/v1/agent/me/location', () => {
    it('should reject location updates for inactive agents', async () => {
      vi.mocked(agentRepository.findByUserId).mockResolvedValueOnce({
        id: 'prof-1',
        isActive: false,
      } as any);

      const res = await request(app)
        .patch('/api/v1/agent/me/location')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({ currentLat: 12.34, currentLng: 56.78 });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/inactive/i);
    });

    it('should successfully update location for active agents', async () => {
      vi.mocked(agentRepository.findByUserId).mockResolvedValueOnce({
        id: 'prof-1',
        isActive: true,
      } as any);

      vi.mocked(agentRepository.updateLocation).mockResolvedValueOnce({
        id: 'prof-1',
        currentLat: 12.34,
        currentLng: 56.78,
      } as any);

      const res = await request(app)
        .patch('/api/v1/agent/me/location')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({ currentLat: 12.34, currentLng: 56.78 });

      expect(res.status).toBe(200);
      expect(res.body.data.currentLat).toBe(12.34);
    });
  });
});

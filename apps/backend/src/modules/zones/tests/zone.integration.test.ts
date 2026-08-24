/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '@/app';
import { signAccessToken } from '@/modules/auth/jwt.util';
import { Role } from '@prisma/client';
import { zoneRepository } from '@/modules/zones/zone.repository';

// Mock the repository to avoid needing a real database
vi.mock('@/modules/zones/zone.repository', () => ({
  zoneRepository: {
    createZone: vi.fn(),
    findByName: vi.fn(),
    findById: vi.fn(),
    findAllZones: vi.fn(),
    updateZone: vi.fn(),
    softDeleteZone: vi.fn(),
    checkPostalCodesExist: vi.fn(),
    assignAreas: vi.fn(),
    removeArea: vi.fn(),
  },
}));

describe('Zone Management API (Integration)', () => {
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

  describe('POST /api/v1/zones', () => {
    it('should create a zone when called by admin', async () => {
      vi.mocked(zoneRepository.findByName).mockResolvedValueOnce(null);
      vi.mocked(zoneRepository.createZone).mockResolvedValueOnce({
        id: 'zone-1',
        name: 'North Zone',
        isActive: true,
      } as any);

      const res = await request(app)
        .post('/api/v1/zones')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'North Zone' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('North Zone');
    });

    it('should block non-admin users', async () => {
      const res = await request(app)
        .post('/api/v1/zones')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: 'South Zone' });

      expect(res.status).toBe(403);
    });

    it('should reject duplicate zone names', async () => {
      vi.mocked(zoneRepository.findByName).mockResolvedValueOnce({
        id: 'zone-1',
        name: 'North Zone',
        deletedAt: null,
      } as any);

      const res = await request(app)
        .post('/api/v1/zones')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'North Zone' });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/already exists/i);
    });
  });

  describe('DELETE /api/v1/zones/:id', () => {
    it('should prevent deleting a zone with assigned areas', async () => {
      vi.mocked(zoneRepository.findById).mockResolvedValueOnce({
        id: 'zone-1',
        name: 'North Zone',
        deletedAt: null,
        areas: [{ id: 'area-1' }],
        _count: { agents: 0 },
      } as any);

      const res = await request(app)
        .delete('/api/v1/zones/zone-1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Cannot delete zone with assigned areas/i);
    });

    it('should prevent deleting a zone with assigned agents', async () => {
      vi.mocked(zoneRepository.findById).mockResolvedValueOnce({
        id: 'zone-2',
        name: 'South Zone',
        deletedAt: null,
        areas: [],
        _count: { agents: 2 },
      } as any);

      const res = await request(app)
        .delete('/api/v1/zones/zone-2')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Cannot delete zone with assigned agents/i);
    });

    it('should successfully soft delete an empty zone', async () => {
      vi.mocked(zoneRepository.findById).mockResolvedValueOnce({
        id: 'zone-3',
        name: 'East Zone',
        deletedAt: null,
        areas: [],
        _count: { agents: 0 },
      } as any);

      vi.mocked(zoneRepository.softDeleteZone).mockResolvedValueOnce({
        id: 'zone-3',
        deletedAt: new Date(),
      } as any);

      const res = await request(app)
        .delete('/api/v1/zones/zone-3')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/Zone deleted successfully/i);
    });
  });

  describe('POST /api/v1/zones/:id/areas', () => {
    it('should prevent assigning areas with existing postal codes', async () => {
      vi.mocked(zoneRepository.findById).mockResolvedValueOnce({
        id: 'zone-1',
        deletedAt: null,
      } as any);

      // Mock that postal code 10001 already exists
      vi.mocked(zoneRepository.checkPostalCodesExist).mockResolvedValueOnce([
        { postalCode: '10001', name: 'Downtown' } as any,
      ]);

      const res = await request(app)
        .post('/api/v1/zones/zone-1/areas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          areas: [{ name: 'Test Area', postalCode: '10001' }],
        });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/Postal codes already assigned/i);
    });

    it('should assign areas successfully', async () => {
      vi.mocked(zoneRepository.findById).mockResolvedValue({
        id: 'zone-1',
        deletedAt: null,
        areas: [{ name: 'Test Area', postalCode: '99999' }],
      } as any);

      vi.mocked(zoneRepository.checkPostalCodesExist).mockResolvedValueOnce([]);

      vi.mocked(zoneRepository.assignAreas).mockResolvedValueOnce({ count: 1 });

      const res = await request(app)
        .post('/api/v1/zones/zone-1/areas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          areas: [{ name: 'Test Area', postalCode: '99999' }],
        });

      expect(res.status).toBe(200);
      expect(res.body.data.areas[0].postalCode).toBe('99999');
    });
  });
});

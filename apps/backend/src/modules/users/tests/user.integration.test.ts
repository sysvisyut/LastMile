/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '@/app';
import { signAccessToken } from '@/modules/auth/jwt.util';
import { Role } from '@prisma/client';
import { userRepository } from '@/modules/users/user.repository';

// Mock the repository to avoid needing a real database
vi.mock('@/modules/users/user.repository', () => ({
  userRepository: {
    findById: vi.fn(),
    findAll: vi.fn(),
    updateCustomerProfile: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

describe('User Management API (Integration)', () => {
  const app = createApp();
  const customerId = 'customer-id';
  const adminId = 'admin-id';
  let customerToken: string;
  let adminToken: string;

  beforeAll(() => {
    customerToken = signAccessToken({
      sub: customerId,
      email: 'customer@test.com',
      role: Role.CUSTOMER,
    });
    adminToken = signAccessToken({ sub: adminId, email: 'admin@test.com', role: Role.ADMIN });
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  describe('GET /api/v1/users/me', () => {
    it('should return profile for logged in customer', async () => {
      vi.mocked(userRepository.findById).mockResolvedValueOnce({
        id: customerId,
        email: 'customer@test.com',
        role: Role.CUSTOMER,
        customerProfile: { name: 'Test Customer' },
      } as any);

      const res = await request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('customer@test.com');
      expect(res.body.data.customerProfile.name).toBe('Test Customer');
    });

    it('should block unauthenticated request', async () => {
      const res = await request(app).get('/api/v1/users/me');
      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/v1/users/me', () => {
    it('should update customer profile successfully', async () => {
      vi.mocked(userRepository.findById).mockResolvedValueOnce({
        id: customerId,
        role: Role.CUSTOMER,
      } as any);
      vi.mocked(userRepository.updateCustomerProfile).mockResolvedValueOnce({
        id: customerId,
        customerProfile: { name: 'Updated Customer Name' },
      } as any);

      const res = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: 'Updated Customer Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.customerProfile.name).toBe('Updated Customer Name');
    });
  });

  describe('GET /api/v1/users', () => {
    it('should return users for admin', async () => {
      vi.mocked(userRepository.findAll).mockResolvedValueOnce({
        total: 1,
        users: [{ id: customerId, email: 'customer@test.com' } as any],
      });

      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.users.length).toBe(1);
    });

    it('should forbid customers from viewing user list', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /api/v1/users/:id/status', () => {
    it('should disable user when requested by admin', async () => {
      vi.mocked(userRepository.findById).mockResolvedValueOnce({
        id: customerId,
        isActive: true,
      } as any);
      vi.mocked(userRepository.updateStatus).mockResolvedValueOnce({
        id: customerId,
        isActive: false,
      } as any);

      const res = await request(app)
        .patch(`/api/v1/users/${customerId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false });

      expect(res.status).toBe(200);
      expect(res.body.data.isActive).toBe(false);
    });

    it('should prevent admin from disabling themselves', async () => {
      const res = await request(app)
        .patch(`/api/v1/users/${adminId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/cannot disable their own account/i);
    });
  });
});

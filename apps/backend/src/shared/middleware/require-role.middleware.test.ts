import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { requireRoles } from './require-role.middleware';
import { UnauthorizedError, ForbiddenError } from '@/shared/errors/http-errors';
import { Role } from '@prisma/client';

describe('requireRoles Middleware', () => {
  const mockResponse = () => ({}) as Response;
  const mockNext = () => vi.fn() as NextFunction;

  it('should throw UnauthorizedError if req.user is missing', () => {
    const middleware = requireRoles(Role.ADMIN);
    const req = {} as Request;
    const res = mockResponse();
    const next = mockNext();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const errorArg = vi.mocked(next).mock.calls[0][0];
    expect(errorArg).toBeInstanceOf(UnauthorizedError);
  });

  it('should throw ForbiddenError if req.user.role is not in allowedRoles', () => {
    const middleware = requireRoles(Role.ADMIN);
    const req = { user: { role: Role.CUSTOMER } } as unknown as Request;
    const res = mockResponse();
    const next = mockNext();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const errorArg = vi.mocked(next).mock.calls[0][0];
    expect(errorArg).toBeInstanceOf(ForbiddenError);
  });

  it('should call next() without error if req.user.role is allowed', () => {
    const middleware = requireRoles(Role.ADMIN, Role.DELIVERY_AGENT);
    const req = { user: { role: Role.DELIVERY_AGENT } } as unknown as Request;
    const res = mockResponse();
    const next = mockNext();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(vi.mocked(next).mock.calls[0][0]).toBeUndefined();
  });
});

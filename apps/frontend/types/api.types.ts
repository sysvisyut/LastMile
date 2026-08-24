/**
 * Shared API response types for the frontend.
 *
 * Must stay in sync with the backend's shared/types/api.types.ts.
 * These types are the contract between frontend and backend.
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: ApiError[];
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  field?: string;
  message: string;
  code?: string;
}

/** Common roles matching the backend Role enum */
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'DELIVERY_AGENT';

/** Authenticated user stored in client state after login */
export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

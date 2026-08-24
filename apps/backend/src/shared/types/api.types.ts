/**
 * Shared API response types.
 *
 * All API responses must conform to these types (from CONTEXT.md §6 / API_CONTRACT.md).
 *
 * Success:  { success: true,  message: string, data: T,    meta?: PaginationMeta }
 * Error:    { success: false, message: string, errors: ApiError[] }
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

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Standard query params for paginated endpoints */
export interface PaginationQuery {
  page?: number;
  limit?: number;
}

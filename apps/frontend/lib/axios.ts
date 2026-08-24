/**
 * Axios instance with default configuration.
 *
 * All API requests in the application must go through this instance —
 * never use the raw axios/fetch APIs directly in components or services.
 *
 * Responsibilities:
 * - Sets base URL from environment
 * - Attaches JWT access token from storage to every request
 * - Handles 401 responses (token refresh will be added in Phase 1)
 */

import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
  withCredentials: false, // Will be enabled when refresh token cookie is implemented
});

// ── Request interceptor — attach access token ─────────────────────────────

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Access token storage strategy will be finalized in Phase 1 (Auth)
    // Using localStorage as a placeholder — will be reviewed against XSS risks
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('lastmile_access_token') : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ── Response interceptor — normalize errors ───────────────────────────────

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Token refresh logic will be implemented in Phase 1
    // For now, just propagate the error
    return Promise.reject(error);
  },
);

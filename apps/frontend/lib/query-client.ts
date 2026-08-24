/**
 * TanStack Query client configuration.
 *
 * Centralized query client setup — sensible defaults that avoid excessive
 * refetching while keeping data reasonably fresh.
 */

import { QueryClient } from '@tanstack/react-query';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Cache data for 1 minute before marking it stale
        staleTime: 60 * 1000,
        // Keep cached data for 5 minutes after the last subscriber unmounts
        gcTime: 5 * 60 * 1000,
        // Don't retry on 4xx errors — those are client mistakes, not transient
        retry: (failureCount, error: unknown) => {
          if (error && typeof error === 'object' && 'status' in error) {
            const status = (error as { status: number }).status;
            if (status >= 400 && status < 500) return false;
          }
          return failureCount < 2;
        },
        // Refetch when the browser tab regains focus
        refetchOnWindowFocus: true,
      },
      mutations: {
        // No automatic retries for mutations — avoid duplicate side effects
        retry: false,
      },
    },
  });
}

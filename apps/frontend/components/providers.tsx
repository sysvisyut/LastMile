'use client';

/**
 * Global application providers.
 *
 * Wraps the app with all required context providers in the correct order:
 * 1. TanStack QueryClientProvider — server state management
 *
 * Note: The `createQueryClient` call is memoized inside the component so that
 * each server render creates a new client (avoids sharing state between users
 * in SSR). On the client, React ensures the component only mounts once, so
 * the client is stable across renders.
 */

import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createQueryClient } from '@/lib/query-client';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // Stable query client for the lifetime of this component
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* DevTools only render in development (tree-shaken in production builds) */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

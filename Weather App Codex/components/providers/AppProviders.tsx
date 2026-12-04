"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useState } from "react";

function shouldRetry(failureCount: number, error: Error): boolean {
  const status = Number(error.message.match(/^HTTP (\d{3})/)?.[1]);
  if (status >= 400 && status < 500) return false;
  return failureCount < 1;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10 * 60 * 1_000,
        gcTime: 60 * 60 * 1_000,
        refetchOnWindowFocus: true,
        retry: shouldRetry,
      },
    },
  }));

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

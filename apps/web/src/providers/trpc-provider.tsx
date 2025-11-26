"use client";

import type { AppRouter } from "@repo/api";
import { useUser } from "@repo/auth/client";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createTRPCClient,
  createWSClient,
  httpBatchLink,
  loggerLink,
  splitLink,
  wsLink,
} from "@trpc/client";
import { Suspense, useEffect, useRef, useState } from "react";
import superjson from "superjson";
import { createQueryClient } from "../lib/query-client";
import { TRPCProvider } from "../lib/trpc-client";

// Backend URLs - configurable via environment variables
const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001";

// Singleton pattern for query client in browser
let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: always create a new query client
    return createQueryClient();
  }
  // Browser: use singleton pattern
  if (!browserQueryClient) {
    browserQueryClient = createQueryClient();
  }
  return browserQueryClient;
}

function TRPCProviderInner({ children }: { children: React.ReactNode }) {
  const user = useUser();
  const tokenRef = useRef<string | null>(null);
  const [isTokenReady, setIsTokenReady] = useState(false);

  // Update token only when user changes
  useEffect(() => {
    let cancelled = false;

    async function updateToken() {
      setIsTokenReady(false);

      if (!user) {
        tokenRef.current = null;
        setIsTokenReady(true);
        return;
      }

      try {
        const authJson = await user.getAuthJson();
        if (!cancelled) {
          tokenRef.current = authJson?.accessToken || null;
          setIsTokenReady(true);
        }
      } catch {
        if (!cancelled) {
          tokenRef.current = null;
          setIsTokenReady(true);
        }
      }
    }

    updateToken();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const [trpcClient] = useState(() => {
    // Create WebSocket client for subscriptions (client-side only)
    const wsClient =
      typeof window !== "undefined"
        ? createWSClient({
            url: `${WS_URL}/trpc`,
            connectionParams: () => {
              return tokenRef.current ? { token: tokenRef.current } : {};
            },
          })
        : null;

    return createTRPCClient<AppRouter>({
      links: [
        // Logger link for development debugging
        loggerLink({
          enabled: (opts) =>
            process.env.NODE_ENV === "development" ||
            (opts.direction === "down" && opts.result instanceof Error),
        }),

        // Split subscriptions to WebSocket, queries/mutations to HTTP
        splitLink({
          condition: (op) => op.type === "subscription",
          true: wsClient
            ? wsLink({
                client: wsClient,
                transformer: superjson,
              })
            : // Fallback to HTTP if no WebSocket (shouldn't happen in browser)
              httpBatchLink({
                url: `${BACKEND_URL}/trpc`,
                transformer: superjson,
              }),
          false: httpBatchLink({
            url: `${BACKEND_URL}/trpc`,
            transformer: superjson,
            headers: () => {
              // Use cached token from ref (updated when user changes)
              return {
                ...(tokenRef.current
                  ? { Authorization: `Bearer ${tokenRef.current}` }
                  : {}),
                "x-trpc-source": "nextjs-react",
              };
            },
          }),
        }),
      ],
    });
  });

  // Don't render children until token is ready to prevent API calls without auth
  if (!isTokenReady) {
    return null;
  }

  return (
    <TRPCProvider trpcClient={trpcClient} queryClient={getQueryClient()}>
      {children}
    </TRPCProvider>
  );
}

export function TRPCReactProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense>
        <TRPCProviderInner>{children}</TRPCProviderInner>
      </Suspense>
    </QueryClientProvider>
  );
}

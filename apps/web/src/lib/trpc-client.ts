import { createTRPCContext } from "@trpc/tanstack-react-query";
import type { AppRouter } from "@repo/api";

// Create tRPC context, provider, and hooks
export const { TRPCProvider, useTRPC, useTRPCClient } =
  createTRPCContext<AppRouter>();

// Re-export type helpers for convenience
export type { RouterInputs, RouterOutputs } from "@repo/api";

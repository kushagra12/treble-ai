import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
export { appRouter, type AppRouter } from "./routers";
export { createContext, type Context, type User } from "./context";
export { router, publicProcedure, protectedProcedure } from "./trpc";

// Type inference helpers for client usage
import type { AppRouter } from "./routers";
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

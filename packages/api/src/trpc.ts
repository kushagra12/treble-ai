import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { Context } from "./context";

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

/**
 * Logging middleware - logs request timing and details
 * Based on tRPC recommended patterns
 */
const loggerMiddleware = t.middleware(async (opts) => {
  const { ctx, path, type } = opts;
  const start = Date.now();

  // Log request start
  console.log(
    `[${ctx.req.requestId}] → ${type.toUpperCase()} ${path}`,
    ctx.user ? `(user: ${ctx.user.id})` : "(anonymous)",
  );

  const result = await opts.next();

  const durationMs = Date.now() - start;
  const status = result.ok ? "✓" : "✗";

  // Log request completion
  if (result.ok) {
    console.log(
      `[${ctx.req.requestId}] ${status} ${type.toUpperCase()} ${path} - ${durationMs}ms`,
    );
  } else {
    console.error(
      `[${ctx.req.requestId}] ${status} ${type.toUpperCase()} ${path} - ${durationMs}ms`,
      { error: "Request failed" },
    );
  }

  return result;
});

export const router = t.router;
export const middleware = t.middleware;

// Base procedure with logging
const baseProcedure = t.procedure.use(loggerMiddleware);
// Public procedure - anyone can call, but still logged
export const publicProcedure = baseProcedure;

// Protected procedure - requires authentication
export const protectedProcedure = baseProcedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

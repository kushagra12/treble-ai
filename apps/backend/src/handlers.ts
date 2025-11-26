import {
  createBunHttpHandler,
  createBunWSHandler,
  type BunWSClientCtx,
} from "trpc-bun-adapter";
import type { ServerWebSocket } from "bun";
import type { AnyRouter } from "@trpc/server";
import { appRouter, createContext } from "@repo/api";
import { logger } from "./logger";
import { corsHeaders } from "./cors";

/**
 * tRPC HTTP handler for queries/mutations
 */
export const httpHandler = createBunHttpHandler({
  router: appRouter,
  endpoint: "/trpc",
  createContext,
  emitWsUpgrades: true,
  responseMeta: () => ({
    headers: corsHeaders,
  }),
});

/**
 * tRPC WebSocket handler for subscriptions
 */
const wsHandler = createBunWSHandler({
  router: appRouter,
  createContext,
});

type WsClient = ServerWebSocket<BunWSClientCtx<AnyRouter>>;

/**
 * WebSocket handler with logging wrapper
 */
export const websocketHandler = {
  ...wsHandler,
  open(ws: WsClient) {
    logger.info("WebSocket connection opened");
    wsHandler.open?.(ws);
  },
  close(ws: WsClient, code: number, reason: string) {
    logger.info("WebSocket connection closed", { code, reason });
    wsHandler.close?.(ws, code, reason);
  },
};

/**
 * Health check endpoint handler
 */
export function handleHealthCheck(): Response {
  return new Response(JSON.stringify({ status: "ok" }), {
    headers: { "Content-Type": "application/json" },
  });
}

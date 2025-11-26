import { logger } from "./logger";
import { handleCors } from "./cors";
import { httpHandler, websocketHandler, handleHealthCheck } from "./handlers";

const PORT = process.env.PORT || 3001;

Bun.serve({
  port: Number(PORT),

  async fetch(req, server) {
    const start = Date.now();
    const url = new URL(req.url);

    // Handle CORS preflight
    const corsResponse = handleCors(req);
    if (corsResponse) return corsResponse;

    // Handle tRPC requests (logging handled by tRPC middleware)
    if (url.pathname.startsWith("/trpc")) {
      return httpHandler(req, server);
    }

    // Health check
    if (url.pathname === "/health") {
      const response = handleHealthCheck();
      logger.request(req.method, url.pathname, 200, Date.now() - start);
      return response;
    }

    // 404 for unknown routes
    logger.request(req.method, url.pathname, 404, Date.now() - start);
    return new Response("Not Found", { status: 404 });
  },

  websocket: websocketHandler,
});

logger.info("Backend server started", {
  port: PORT,
  http: `http://localhost:${PORT}/trpc`,
  ws: `ws://localhost:${PORT}/trpc`,
});

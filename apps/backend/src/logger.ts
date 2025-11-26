/**
 * Simple logger utility for the backend server
 */
export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] INFO: ${message}`, meta ? meta : "");
  },

  error: (message: string, meta?: Record<string, unknown>) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ERROR: ${message}`, meta ? meta : "");
  },

  warn: (message: string, meta?: Record<string, unknown>) => {
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] WARN: ${message}`, meta ? meta : "");
  },

  request: (
    method: string,
    path: string,
    status: number,
    durationMs: number
  ) => {
    const timestamp = new Date().toISOString();
    const statusIcon = status < 300 ? "✓" : "✗";
    console.log(
      `[${timestamp}] ${statusIcon} ${method} ${path} ${status} - ${durationMs}ms`
    );
  },
};

import { StackClientApp } from "@stackframe/stack";

export const stackClientApp = new StackClientApp({
  tokenStore: "nextjs-cookie",
});

// Re-export hooks to ensure they use the same module instance as the provider
export { useUser, useStackApp } from "@stackframe/stack";

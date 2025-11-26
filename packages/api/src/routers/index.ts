import { router } from "../trpc";
import { widgetRouter } from "./widget";
import { workspaceRouter } from "./workspace";

export const appRouter = router({
  widget: widgetRouter,
  workspace: workspaceRouter,
});

export type AppRouter = typeof appRouter;

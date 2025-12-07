import {
  db,
  desc,
  eq,
  widget,
  widgetUpdate,
  workspace,
} from "@repo/database";
import { applyPatch, type Operation, type WidgetUpdateEvent } from "@repo/sync";
import { EventEmitter } from "events";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";

// Event emitter for real-time updates (scoped by workspace)
const ee = new EventEmitter();

// Zod schema for JSON Patch operations
const patchOperationSchema = z.object({
  op: z.enum(["add", "remove", "replace", "move", "copy", "test"]),
  path: z.string(),
  value: z.any().optional(),
  from: z.string().optional(),
});

const patchSchema = z.array(patchOperationSchema);

export const widgetRouter = router({
  listByWorkspace: protectedProcedure
    .input(z.object({ workspaceId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Verify workspace ownership
      const [ws] = await db
        .select()
        .from(workspace)
        .where(eq(workspace.id, input.workspaceId));

      if (!ws || ws.ownerId !== ctx.user.id) {
        throw new Error("Workspace not found");
      }

      return db
        .select()
        .from(widget)
        .where(eq(widget.workspaceId, input.workspaceId));
    }),

  byId: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const [result] = await db
        .select({
          widget: widget,
          workspace: workspace,
        })
        .from(widget)
        .innerJoin(workspace, eq(widget.workspaceId, workspace.id))
        .where(eq(widget.id, input.id));

      if (!result) {
        return null;
      }

      if (result.workspace.ownerId !== ctx.user.id) {
        return null;
      }

      return result.widget;
    }),

  update: protectedProcedure
    .input(
      z.object({
        widgetId: z.number(),
        patch: patchSchema,
        source: z.enum(["user", "ai", "system"]).default("user"),
        sessionId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Get current widget and verify ownership
      const [result] = await db
        .select({
          widget: widget,
          workspace: workspace,
        })
        .from(widget)
        .innerJoin(workspace, eq(widget.workspaceId, workspace.id))
        .where(eq(widget.id, input.widgetId));

      if (!result) {
        throw new Error("Widget not found");
      }

      if (result.workspace.ownerId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const currentWidget = result.widget;

      // Apply patch to current value
      const currentValue = (currentWidget.value as object) || {};
      const newValue = applyPatch(currentValue, input.patch as Operation[]);
      const newVersion = currentWidget.version + 1;

      // Update widget in database
      const [updatedWidget] = await db
        .update(widget)
        .set({
          value: newValue,
          version: newVersion,
          updatedAt: new Date(),
        })
        .where(eq(widget.id, input.widgetId))
        .returning();

      // Store update in history
      await db.insert(widgetUpdate).values({
        widgetId: input.widgetId,
        patch: input.patch,
        source: input.source,
        sourceId: ctx.user.id,
      });

      // Prune old updates (keep last 50)
      const updates = await db
        .select({ id: widgetUpdate.id })
        .from(widgetUpdate)
        .where(eq(widgetUpdate.widgetId, input.widgetId))
        .orderBy(desc(widgetUpdate.createdAt));

      if (updates.length > 50) {
        const idsToDelete = updates.slice(50).map((u) => u.id);
        for (const id of idsToDelete) {
          await db.delete(widgetUpdate).where(eq(widgetUpdate.id, id));
        }
      }

      // Emit event for subscribers
      const event: WidgetUpdateEvent = {
        widgetId: input.widgetId,
        workspaceId: currentWidget.workspaceId,
        patch: input.patch as Operation[],
        version: newVersion,
        source: input.source,
        sourceId: ctx.user.id,
        sessionId: input.sessionId ?? null,
      };
      ee.emit(`widget:update:${currentWidget.workspaceId}`, event);

      return updatedWidget;
    }),

  getHistory: protectedProcedure
    .input(
      z.object({
        widgetId: z.number(),
        limit: z.number().min(1).max(50).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      // Get widget and verify ownership
      const [result] = await db
        .select({
          widgetUpdate: widgetUpdate,
          workspace: workspace,
        })
        .from(widgetUpdate)
        .innerJoin(widget, eq(widgetUpdate.widgetId, widget.id))
        .innerJoin(workspace, eq(widget.workspaceId, workspace.id))
        .where(eq(widgetUpdate.widgetId, input.widgetId));

      if (!result) {
        throw new Error("Widget not found");
      }

      if (result.workspace.ownerId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return result.widgetUpdate;
    }),

  // WebSocket subscription for real-time updates
  onUpdate: protectedProcedure
    .input(z.object({ workspaceId: z.number() }))
    .subscription(async function* ({ ctx, input }) {
      // Verify workspace ownership
      const [ws] = await db
        .select()
        .from(workspace)
        .where(eq(workspace.id, input.workspaceId));

      if (!ws || ws.ownerId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      let resolve: ((event: WidgetUpdateEvent) => void) | null = null;

      const handler = (event: WidgetUpdateEvent) => {
        resolve?.(event);
      };

      const eventName = `widget:update:${input.workspaceId}`;
      ee.on(eventName, handler);

      try {
        while (true) {
          const event = await new Promise<WidgetUpdateEvent>(
            (r) => (resolve = r)
          );
          yield event;
        }
      } finally {
        ee.off(eventName, handler);
      }
    }),
});

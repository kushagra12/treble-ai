import { db, eq, widget, workspace } from "@repo/database";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";

export const workspaceRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, ctx.user.id));
  }),

  byId: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const [ws] = await db
        .select()
        .from(workspace)
        .where(eq(workspace.id, input.id));

      if (!ws || ws.ownerId !== ctx.user.id) {
        return null;
      }

      return ws;
    }),

  create: protectedProcedure
    .input(z.object({ name: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const [ws] = await db
        .insert(workspace)
        .values({
          name: input.name,
          ownerId: ctx.user.id,
        })
        .returning();

      if (!ws) {
        throw new Error("Failed to create workspace");
      }

      // Create default widgets (one chat, one text)
      await db.insert(widget).values([
        {
          type: "chat",
          workspaceId: ws.id,
          value: { messages: [] },
        },
        {
          type: "text",
          workspaceId: ws.id,
          value: { content: "" },
        },
      ]);

      return ws;
    }),

  getOrCreateDefault: protectedProcedure.query(async ({ ctx }) => {
    // Check if user has any workspaces
    const existingWorkspaces = await db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, ctx.user.id))
      .limit(1);

    if (existingWorkspaces.length > 0) {
      // Return first workspace with its widgets
      const ws = existingWorkspaces[0]!;
      const widgets = await db
        .select()
        .from(widget)
        .where(eq(widget.workspaceId, ws.id));

      return { workspace: ws, widgets };
    }

    // Create default workspace
    const [newWorkspace] = await db
      .insert(workspace)
      .values({
        name: "My Workspace",
        ownerId: ctx.user.id,
      })
      .returning();

    if (!newWorkspace) {
      throw new Error("Failed to create workspace");
    }

    // Create default widgets
    const defaultWidgets = await db
      .insert(widget)
      .values([
        {
          type: "chat",
          workspaceId: newWorkspace.id,
          value: { messages: [] },
        },
        {
          type: "text",
          workspaceId: newWorkspace.id,
          value: { content: "" },
        },
      ])
      .returning();

    return { workspace: newWorkspace, widgets: defaultWidgets };
  }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db
        .delete(workspace)
        .where(eq(workspace.id, input.id));

      return { success: true };
    }),
});

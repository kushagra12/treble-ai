import { usersSync } from "drizzle-orm/neon";
import {
  integer,
  json,
  pgTable,
  point,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const widget = pgTable("widget", {
  id: serial("id").primaryKey(),
  position: point(),
  type: text("type").notNull(),
  workspaceId: integer("workspace_id")
    .notNull()
    .references(() => workspace.id, { onDelete: "cascade" }),
  value: json("value"),
  version: integer("version").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const widgetUpdate = pgTable("widget_update", {
  id: serial("id").primaryKey(),
  widgetId: integer("widget_id")
    .notNull()
    .references(() => widget.id, { onDelete: "cascade" }),
  patch: json("patch").notNull(),
  source: text("source").notNull(), // "user" | "ai" | "system"
  sourceId: text("source_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workspace = pgTable("workspace", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => usersSync.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

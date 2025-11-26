import { createStore } from "zustand";
import {
  applyPatch,
  createPatch,
  type Operation,
  type WidgetValue,
  type WidgetType,
} from "@repo/sync";

// Types
export interface Widget {
  id: number;
  type: WidgetType;
  value: WidgetValue;
}

export interface WorkspaceState {
  // Data
  workspaceId: number;
  widgets: Map<number, Widget>;

  // Status
  connectionStatus: "idle" | "connecting" | "pending" | "error";
  isLoading: boolean;

  // Session
  sessionId: string;

  // Pending syncs (for optimistic updates)
  pendingSyncs: Map<number, { value: WidgetValue; patch: Operation[] }>;
}

export interface WorkspaceActions {
  // Widget actions
  setWidgets: (widgets: Widget[]) => void;
  updateWidgetValue: (widgetId: number, newValue: WidgetValue) => Operation[];
  applyRemotePatch: (widgetId: number, patch: Operation[]) => void;

  // Status actions
  setConnectionStatus: (status: WorkspaceState["connectionStatus"]) => void;
  setLoading: (isLoading: boolean) => void;

  // Sync tracking
  markSyncPending: (
    widgetId: number,
    value: WidgetValue,
    patch: Operation[]
  ) => void;
  markSyncComplete: (widgetId: number) => void;

  // Getters
  getWidget: (widgetId: number) => Widget | undefined;
  getWidgetValue: <T extends WidgetValue>(widgetId: number) => T | undefined;
}

export type WorkspaceStore = WorkspaceState & WorkspaceActions;

// Store factory (creates scoped store per workspace)
export const createWorkspaceStore = (workspaceId: number, sessionId: string) => {
  return createStore<WorkspaceStore>((set, get) => ({
    // Initial state
    workspaceId,
    sessionId,
    widgets: new Map(),
    connectionStatus: "idle",
    isLoading: true,
    pendingSyncs: new Map(),

    // Actions
    setWidgets: (widgets) =>
      set({
        widgets: new Map(widgets.map((w) => [w.id, w])),
        isLoading: false,
      }),

    updateWidgetValue: (widgetId, newValue) => {
      const widget = get().widgets.get(widgetId);
      if (!widget) return [];

      const patch = createPatch(widget.value as object, newValue as object);

      if (patch.length > 0) {
        set((state) => {
          const newWidgets = new Map(state.widgets);
          newWidgets.set(widgetId, { ...widget, value: newValue });
          return { widgets: newWidgets };
        });
      }

      return patch;
    },

    applyRemotePatch: (widgetId, patch) => {
      set((state) => {
        const widget = state.widgets.get(widgetId);
        if (!widget || patch.length === 0) return state;

        const newValue = applyPatch(widget.value as object, patch) as WidgetValue;
        const newWidgets = new Map(state.widgets);
        newWidgets.set(widgetId, { ...widget, value: newValue });
        return { widgets: newWidgets };
      });
    },

    setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
    setLoading: (isLoading) => set({ isLoading }),

    markSyncPending: (widgetId, value, patch) =>
      set((state) => ({
        pendingSyncs: new Map(state.pendingSyncs).set(widgetId, {
          value,
          patch,
        }),
      })),

    markSyncComplete: (widgetId) =>
      set((state) => {
        const newPending = new Map(state.pendingSyncs);
        newPending.delete(widgetId);
        return { pendingSyncs: newPending };
      }),

    getWidget: (widgetId) => get().widgets.get(widgetId),
    getWidgetValue: <T extends WidgetValue>(widgetId: number) =>
      get().widgets.get(widgetId)?.value as T | undefined,
  }));
};

export type WorkspaceStoreApi = ReturnType<typeof createWorkspaceStore>;

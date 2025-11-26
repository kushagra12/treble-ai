"use client";

import { useUser } from "@repo/auth/client";
import type { WidgetUpdateEvent } from "@repo/sync";
import { useTRPC } from "@repo/web/lib/trpc-client";
import { useQuery } from "@tanstack/react-query";
import { useSubscription } from "@trpc/tanstack-react-query";
import { useEffect } from "react";
import { WidgetContainer } from "./widget-container";
import { WorkspaceBackground } from "./workspace-background";
import { useWorkspaceStore, useWorkspaceStoreApi } from "./workspace-provider";

interface WorkspaceContentProps {
  workspaceId: number;
}

export function WorkspaceContent({ workspaceId }: WorkspaceContentProps) {
  const trpc = useTRPC();
  const user = useUser();
  const storeApi = useWorkspaceStoreApi();
  const sessionId = useWorkspaceStore((s) => s.sessionId);

  // Fetch workspace
  const { data: workspace, isLoading: workspaceLoading } = useQuery(
    trpc.workspace.byId.queryOptions({ id: workspaceId }),
  );

  // Fetch widgets
  const { data: widgetsData, isLoading: widgetsLoading } = useQuery(
    trpc.widget.listByWorkspace.queryOptions(
      { workspaceId },
      { enabled: !!workspace },
    ),
  );

  // Initialize widgets in store when data loads
  useEffect(() => {
    if (widgetsData) {
      storeApi.getState().setWidgets(
        widgetsData.map((w) => ({
          id: w.id,
          type: w.type as "chat" | "text",
          value: w.value as Record<string, unknown>,
        })),
      );
    }
  }, [widgetsData, storeApi]);

  // Update loading state
  useEffect(() => {
    storeApi.getState().setLoading(workspaceLoading || widgetsLoading);
  }, [workspaceLoading, widgetsLoading, storeApi]);

  // Subscribe to widget updates
  useSubscription(
    trpc.widget.onUpdate.subscriptionOptions(
      { workspaceId },
      {
        enabled: !!user && !!workspace,
        onStarted: () => storeApi.getState().setConnectionStatus("pending"),
        onData: (event: WidgetUpdateEvent) => {
          // Skip updates from current tab
          if (event.sessionId === sessionId) return;

          // Apply patch to store
          storeApi.getState().applyRemotePatch(event.widgetId, event.patch);
        },
        onError: () => storeApi.getState().setConnectionStatus("error"),
        onConnectionStateChange: (state) => {
          storeApi
            .getState()
            .setConnectionStatus(
              state.type as "idle" | "connecting" | "pending" | "error",
            );
        },
      },
    ),
  );

  return (
    <WorkspaceBackground>
      <WidgetContainer />
    </WorkspaceBackground>
  );
}

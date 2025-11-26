"use client";

import type { TextWidgetValue, Operation } from "@repo/sync";
import { TextWidget } from "@repo/ui/components/widget/text-widget";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useTRPC } from "@repo/web/lib/trpc-client";
import { useWorkspaceStore, useWorkspaceStoreApi } from "./workspace-provider";

interface SyncedTextWidgetProps {
  widgetId: number;
}

export function SyncedTextWidget({ widgetId }: SyncedTextWidgetProps) {
  const [isSyncing, setIsSyncing] = useState(false);

  const trpc = useTRPC();
  const storeApi = useWorkspaceStoreApi();
  const sessionId = useWorkspaceStore((s) => s.sessionId);
  const value = useWorkspaceStore(
    (s) => s.widgets.get(widgetId)?.value as TextWidgetValue | undefined
  );

  // Mutation for syncing to server
  const updateMutation = useMutation(
    trpc.widget.update.mutationOptions({
      onSuccess: () => setIsSyncing(false),
      onError: (error) => {
        console.error("Failed to sync widget:", error);
        setIsSyncing(false);
      },
    })
  );

  // Debounced sync
  const debouncedSync = useDebouncedCallback((patch: Operation[]) => {
    if (patch.length === 0) return;
    setIsSyncing(true);
    updateMutation.mutate({ widgetId, patch, source: "user", sessionId });
  }, 1000);

  const handleChange = (content: string) => {
    const newValue: TextWidgetValue = { content };
    const patch = storeApi.getState().updateWidgetValue(widgetId, newValue);

    if (patch.length > 0) {
      debouncedSync(patch);
    }
  };

  return (
    <TextWidget
      value={value?.content ?? ""}
      onChange={handleChange}
      isSyncing={isSyncing}
    />
  );
}

"use client";

import type { ChatWidgetValue, Operation } from "@repo/sync";
import { generateMessageId } from "@repo/sync";
import { ChatWidget } from "@repo/ui/components/widget/chat-widget";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useTRPC } from "@repo/web/lib/trpc-client";
import { useWorkspaceStore, useWorkspaceStoreApi } from "./workspace-provider";

interface SyncedChatWidgetProps {
  widgetId: number;
}

export function SyncedChatWidget({ widgetId }: SyncedChatWidgetProps) {
  const [isSyncing, setIsSyncing] = useState(false);

  const trpc = useTRPC();
  const storeApi = useWorkspaceStoreApi();
  const sessionId = useWorkspaceStore((s) => s.sessionId);
  const value = useWorkspaceStore(
    (s) => s.widgets.get(widgetId)?.value as ChatWidgetValue | undefined
  );

  const messages = value?.messages ?? [];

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

  const handleSendMessage = (content: string) => {
    const newMessage = {
      id: generateMessageId(),
      role: "user" as const,
      content,
      timestamp: new Date().toISOString(),
    };

    const newValue: ChatWidgetValue = { messages: [...messages, newMessage] };
    const patch = storeApi.getState().updateWidgetValue(widgetId, newValue);

    if (patch.length > 0) {
      debouncedSync(patch);
    }
  };

  return (
    <ChatWidget
      messages={messages}
      onSendMessage={handleSendMessage}
      isSyncing={isSyncing}
    />
  );
}

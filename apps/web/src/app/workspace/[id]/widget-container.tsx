"use client";

import { useShallow } from "zustand/react/shallow";
import { useWorkspaceStore } from "./workspace-provider";
import { SyncedChatWidget } from "./synced-chat-widget";
import { SyncedTextWidget } from "./synced-text-widget";

export function WidgetContainer() {
  const widgets = useWorkspaceStore(
    useShallow((s) => Array.from(s.widgets.values()))
  );

  return (
    <div className="flex h-full items-center justify-center gap-8 p-8">
      {widgets.map((widget) => {
        if (widget.type === "chat") {
          return <SyncedChatWidget key={widget.id} widgetId={widget.id} />;
        }
        if (widget.type === "text") {
          return <SyncedTextWidget key={widget.id} widgetId={widget.id} />;
        }
        return null;
      })}
    </div>
  );
}

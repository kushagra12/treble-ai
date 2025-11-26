"use client";

import type { ReactNode } from "react";
import { WidgetBackground } from "@repo/ui/components/widget/widget-background";
import { useWorkspaceStore } from "./workspace-provider";

interface WorkspaceBackgroundProps {
  children: ReactNode;
}

export function WorkspaceBackground({ children }: WorkspaceBackgroundProps) {
  const connectionStatus = useWorkspaceStore((s) => s.connectionStatus);
  const isLoading = useWorkspaceStore((s) => s.isLoading);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading workspace...</p>
      </div>
    );
  }

  return (
    <WidgetBackground
      className="h-screen w-screen"
      rounded="none"
      gridSize={20}
      backgroundColor="#1e1e2e"
      gridColor="#313244"
    >
      {/* Connection status indicator */}
      <div className="absolute right-4 top-4 z-20">
        <ConnectionIndicator status={connectionStatus} />
      </div>

      {children}
    </WidgetBackground>
  );
}

interface ConnectionConfig {
  bg: string;
  text: string;
  dot: string;
  label: string;
}

const connectionConfigs: Record<string, ConnectionConfig> = {
  pending: {
    bg: "bg-green-500/20",
    text: "text-green-400",
    dot: "bg-green-400",
    label: "Connected",
  },
  connecting: {
    bg: "bg-yellow-500/20",
    text: "text-yellow-400",
    dot: "bg-yellow-400",
    label: "Connecting...",
  },
  error: {
    bg: "bg-red-500/20",
    text: "text-red-400",
    dot: "bg-red-400",
    label: "Disconnected",
  },
  idle: {
    bg: "bg-gray-500/20",
    text: "text-gray-400",
    dot: "bg-gray-400",
    label: "Offline",
  },
};

const defaultConfig: ConnectionConfig = {
  bg: "bg-gray-500/20",
  text: "text-gray-400",
  dot: "bg-gray-400",
  label: "Offline",
};

function ConnectionIndicator({ status }: { status: string }) {
  const config = connectionConfigs[status] ?? defaultConfig;

  return (
    <div
      className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs ${config.bg} ${config.text}`}
    >
      <span className={`size-2 rounded-full ${config.dot}`} />
      {config.label}
    </div>
  );
}

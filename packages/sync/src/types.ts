// Standard JSON Patch (RFC 6902) operation types
// Excludes fast-json-patch's internal "_get" operation
export type Operation = {
  op: "add" | "remove" | "replace" | "move" | "copy" | "test";
  path: string;
  value?: unknown;
  from?: string;
};

// Widget value types
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ChatWidgetValue {
  messages: ChatMessage[];
}

export interface TextWidgetValue {
  content: string;
}

export type WidgetValue = ChatWidgetValue | TextWidgetValue | Record<string, unknown>;

// Widget update event (sent via WebSocket)
export interface WidgetUpdateEvent {
  widgetId: number;
  workspaceId: number;
  patch: Operation[];
  version: number;
  source: "user" | "ai" | "system";
  sourceId: string | null;
  sessionId: string | null; // Unique per browser tab to filter self-updates
}

// Widget types
export type WidgetType = "chat" | "text";

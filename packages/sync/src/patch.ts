import {
  applyPatch as fjpApplyPatch,
  compare,
  type Operation as FJPOperation,
} from "fast-json-patch";
import type { ChatWidgetValue, Operation, TextWidgetValue, WidgetValue } from "./types";

/**
 * Create a JSON Patch (RFC 6902) from old to new value
 */
export function createPatch<T extends object>(
  oldValue: T,
  newValue: T
): Operation[] {
  // compare returns fast-json-patch Operations, cast to our standard type
  return compare(oldValue, newValue) as Operation[];
}

/**
 * Apply a JSON Patch to a value, returning the new value
 */
export function applyPatch<T extends object>(
  value: T,
  patch: Operation[]
): T {
  // Cast our Operation[] to fast-json-patch's expected type
  const result = fjpApplyPatch(structuredClone(value), patch as FJPOperation[], true, false);
  return result.newDocument as T;
}

/**
 * Merge widget values based on widget type
 * Handles concurrent updates by merging non-conflicting changes
 */
export function mergeWidgetValues(
  widgetType: string,
  base: WidgetValue,
  incoming: WidgetValue
): WidgetValue {
  if (widgetType === "chat") {
    return mergeChatValues(
      base as ChatWidgetValue,
      incoming as ChatWidgetValue
    );
  }

  if (widgetType === "text") {
    // For text, incoming (latest) wins
    return incoming;
  }

  // Default: shallow merge
  return { ...base, ...incoming };
}

/**
 * Merge chat widget values by combining messages
 */
function mergeChatValues(
  base: ChatWidgetValue,
  incoming: ChatWidgetValue
): ChatWidgetValue {
  const baseMessages = base.messages || [];
  const incomingMessages = incoming.messages || [];

  // Create a map of messages by ID
  const messageMap = new Map<string, (typeof baseMessages)[0]>();

  // Add base messages
  for (const msg of baseMessages) {
    messageMap.set(msg.id, msg);
  }

  // Add/update with incoming messages
  for (const msg of incomingMessages) {
    messageMap.set(msg.id, msg);
  }

  // Sort by timestamp
  const mergedMessages = Array.from(messageMap.values()).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return { messages: mergedMessages };
}

/**
 * Check if a patch conflicts with the current state
 */
export function hasConflict(
  currentValue: WidgetValue,
  basePatch: Operation[],
  incomingPatch: Operation[]
): boolean {
  // Check if patches modify the same paths
  const basePaths = new Set(basePatch.map((op) => op.path));
  const incomingPaths = incomingPatch.map((op) => op.path);

  for (const path of incomingPaths) {
    if (basePaths.has(path)) {
      return true;
    }
  }

  return false;
}

/**
 * Generate a unique message ID
 */
export function generateMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

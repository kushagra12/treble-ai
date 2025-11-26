"use client";

import { createContext, useContext, useRef, type ReactNode } from "react";
import { useStore } from "zustand";
import {
  createWorkspaceStore,
  type WorkspaceStore,
  type WorkspaceStoreApi,
} from "@repo/web/stores/workspace-store";

// Generate unique session ID per tab
function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

// Store session ID at module level (persists per tab)
let tabSessionId: string | null = null;
export function getTabSessionId(): string {
  if (!tabSessionId) {
    tabSessionId = generateSessionId();
  }
  return tabSessionId;
}

// Context
const WorkspaceStoreContext = createContext<WorkspaceStoreApi | null>(null);

// Provider
interface WorkspaceProviderProps {
  workspaceId: number;
  children: ReactNode;
}

export function WorkspaceProvider({
  workspaceId,
  children,
}: WorkspaceProviderProps) {
  const storeRef = useRef<WorkspaceStoreApi | null>(null);

  if (storeRef.current === null) {
    storeRef.current = createWorkspaceStore(workspaceId, getTabSessionId());
  }

  return (
    <WorkspaceStoreContext.Provider value={storeRef.current}>
      {children}
    </WorkspaceStoreContext.Provider>
  );
}

// Hook to use the store with selector
export function useWorkspaceStore<T>(selector: (state: WorkspaceStore) => T): T {
  const store = useContext(WorkspaceStoreContext);
  if (!store) {
    throw new Error("useWorkspaceStore must be used within WorkspaceProvider");
  }
  return useStore(store, selector);
}

// Hook to get store API (for actions)
export function useWorkspaceStoreApi(): WorkspaceStoreApi {
  const store = useContext(WorkspaceStoreContext);
  if (!store) {
    throw new Error(
      "useWorkspaceStoreApi must be used within WorkspaceProvider"
    );
  }
  return store;
}

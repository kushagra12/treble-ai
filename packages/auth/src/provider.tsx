"use client";

import { StackProvider, StackTheme } from "@stackframe/stack";
import type { ReactNode } from "react";
import { stackClientApp } from "./client";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <StackProvider app={stackClientApp}>
      <StackTheme>{children}</StackTheme>
    </StackProvider>
  );
}

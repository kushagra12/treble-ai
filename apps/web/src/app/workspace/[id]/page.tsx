"use client";

import { useUser } from "@repo/auth/client";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { WorkspaceProvider } from "./workspace-provider";
import { WorkspaceContent } from "./workspace-content";

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const user = useUser();

  const workspaceId = Number(params.id);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      router.push("/handler/sign-in");
    }
  }, [user, router]);

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">Redirecting to sign in...</p>
      </div>
    );
  }

  return (
    <WorkspaceProvider workspaceId={workspaceId}>
      <WorkspaceContent workspaceId={workspaceId} />
    </WorkspaceProvider>
  );
}

"use client";

import { useUser } from "@repo/auth/client";
import { Button } from "@repo/ui/components/base/button";
import { UserProfile } from "@repo/ui/components/widget/user-profile";
import { WorkspaceCard } from "@repo/ui/components/widget/workspace-card";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "@repo/ui/icons";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTRPC } from "@repo/web/lib/trpc-client";

export default function WorkspacesPage() {
  const user = useUser();
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);

  // Fetch workspaces
  const workspaceListOptions = trpc.workspace.list.queryOptions();
  const { data: workspaces, isLoading } = useQuery(workspaceListOptions);

  // Create workspace mutation
  const createMutation = useMutation(
    trpc.workspace.create.mutationOptions({
      onSuccess: (newWorkspace) => {
        queryClient.invalidateQueries({ queryKey: workspaceListOptions.queryKey });
        router.push(`/workspace/${newWorkspace.id}`);
      },
    })
  );

  // Delete workspace mutation
  const deleteMutation = useMutation(
    trpc.workspace.delete.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: workspaceListOptions.queryKey });
      },
    })
  );

  // Redirect if not authenticated
  useEffect(() => {
    if (!user && !isLoading) {
      router.push("/handler/sign-in");
    }
  }, [user, isLoading, router]);

  const handleCreateWorkspace = async () => {
    setIsCreating(true);
    try {
      await createMutation.mutateAsync({
        name: `Workspace ${(workspaces?.length ?? 0) + 1}`,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteWorkspace = (id: number) => {
    if (confirm("Are you sure you want to delete this workspace?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleSignOut = async () => {
    await user?.signOut();
    router.push("/handler/sign-in");
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">Redirecting to sign in...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Workspaces</h1>
            <p className="text-muted-foreground">
              Select a workspace or create a new one
            </p>
          </div>
          <Button
            onClick={handleCreateWorkspace}
            disabled={isCreating || createMutation.isPending}
          >
            <Plus className="mr-2 size-4" />
            New Workspace
          </Button>
        </div>

        {/* User Profile */}
        <div className="mb-8">
          <UserProfile
            name={user.displayName}
            email={user.primaryEmail}
            avatarUrl={user.profileImageUrl}
            onSignOut={handleSignOut}
          />
        </div>

        {/* Workspaces List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Loading workspaces...</p>
          </div>
        ) : workspaces?.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
            <p className="mb-4 text-muted-foreground">
              No workspaces yet. Create your first one!
            </p>
            <Button
              onClick={handleCreateWorkspace}
              disabled={isCreating || createMutation.isPending}
            >
              <Plus className="mr-2 size-4" />
              Create Workspace
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {workspaces?.map((workspace) => (
              <WorkspaceCard
                key={workspace.id}
                name={workspace.name}
                createdAt={workspace.createdAt}
                onClick={() => router.push(`/workspace/${workspace.id}`)}
                onDelete={() => handleDeleteWorkspace(workspace.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

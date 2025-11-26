"use client";

import * as React from "react";
import { LogOut, User } from "lucide-react";

import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/base/button";

interface UserProfileProps extends React.ComponentProps<"div"> {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  onSignOut?: () => void;
}

function UserProfile({
  className,
  name,
  email,
  avatarUrl,
  onSignOut,
  ...props
}: UserProfileProps) {
  const displayName = name || email?.split("@")[0] || "User";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      data-slot="user-profile"
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border bg-card p-3",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="size-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
            {initials}
          </div>
        )}
        <div className="flex flex-col">
          <span className="text-sm font-medium">{displayName}</span>
          {email && (
            <span className="text-xs text-muted-foreground">{email}</span>
          )}
        </div>
      </div>
      {onSignOut && (
        <Button variant="ghost" size="icon" onClick={onSignOut}>
          <LogOut className="size-4" />
        </Button>
      )}
    </div>
  );
}

export { UserProfile };
export type { UserProfileProps };

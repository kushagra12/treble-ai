"use client";

import * as React from "react";
import { MoreVertical, Trash2 } from "lucide-react";

import { cn } from "@repo/ui/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@repo/ui/components/base/card";
import { Button } from "@repo/ui/components/base/button";

interface WorkspaceCardProps extends React.ComponentProps<"div"> {
  name: string;
  description?: string;
  createdAt?: Date | string;
  onClick?: () => void;
  onDelete?: () => void;
}

function WorkspaceCard({
  className,
  name,
  description,
  createdAt,
  onClick,
  onDelete,
  ...props
}: WorkspaceCardProps) {
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.();
  };

  return (
    <Card
      data-slot="workspace-card"
      className={cn(
        "group cursor-pointer transition-colors hover:bg-accent/50",
        className
      )}
      onClick={onClick}
      {...props}
    >
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-lg">{name}</CardTitle>
          {(description || formattedDate) && (
            <CardDescription>
              {description || `Created ${formattedDate}`}
            </CardDescription>
          )}
        </div>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleDelete}
          >
            <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
          </Button>
        )}
      </CardHeader>
    </Card>
  );
}

export { WorkspaceCard };
export type { WorkspaceCardProps };

"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@repo/ui/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@repo/ui/components/base/card";
import { Textarea } from "@repo/ui/components/base/textarea";

interface TextWidgetProps
  extends Omit<React.ComponentProps<"div">, "onChange"> {
  title?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  isSyncing?: boolean;
}

function TextWidget({
  className,
  title = "Notes",
  placeholder = "Start typing...",
  value,
  onChange,
  isSyncing = false,
  ...props
}: TextWidgetProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <Card
      data-slot="text-widget"
      className={cn("flex h-[500px] w-[400px] flex-col", className)}
      {...props}
    >
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          {isSyncing && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-4">
        <Textarea
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          className="h-full min-h-0 resize-none border-0 bg-transparent p-0 focus-visible:ring-0"
        />
      </CardContent>
    </Card>
  );
}

export { TextWidget };
export type { TextWidgetProps };

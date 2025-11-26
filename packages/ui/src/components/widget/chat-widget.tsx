"use client";

import * as React from "react";
import { Loader2, Send } from "lucide-react";

import { cn } from "@repo/ui/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@repo/ui/components/base/card";
import { Button } from "@repo/ui/components/base/button";
import { Input } from "@repo/ui/components/base/input";
import { ScrollArea } from "@repo/ui/components/base/scroll-area";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

interface ChatWidgetProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  title?: string;
  messages: Message[];
  onSendMessage: (content: string) => void;
  isSyncing?: boolean;
  placeholder?: string;
}

function ChatWidget({
  className,
  title = "Chat",
  messages,
  onSendMessage,
  isSyncing = false,
  placeholder = "Type a message...",
  ...props
}: ChatWidgetProps) {
  const [input, setInput] = React.useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card
      data-slot="chat-widget"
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
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full p-4">
          <div className="flex flex-col gap-3">
            {messages.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                No messages yet. Start a conversation!
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground ml-auto"
                      : "bg-muted mr-auto"
                  )}
                >
                  {message.content}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="gap-2 border-t">
        <Input
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
        <Button size="icon" onClick={handleSend} disabled={!input.trim()}>
          <Send className="size-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}

export { ChatWidget };
export type { ChatWidgetProps, Message };

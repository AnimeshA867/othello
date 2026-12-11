"use client";

import type React from "react";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, X, Send } from "lucide-react";

interface ChatMessage {
  message: string;
  sender: "black" | "white";
  senderName: string;
  timestamp: number;
  isLocal?: boolean;
}

interface ChatBoxProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  playerColor: "black" | "white";
  isOpen?: boolean;
  onToggle?: () => void;
}

export function ChatBox({
  messages,
  onSendMessage,
  playerColor,
  isOpen: controlledIsOpen,
  onToggle,
}: ChatBoxProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [lastSeenCount, setLastSeenCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isOpen =
    controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;

  const setIsOpen = (next: boolean) => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalIsOpen(next);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setLastSeenCount(messages.length);
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length]);

  const unreadCount = isOpen ? 0 : Math.max(0, messages.length - lastSeenCount);

  const sendMessage = () => {
    const trimmed = message.trim();
    if (trimmed) {
      onSendMessage(trimmed);
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4 z-50">
      {!isOpen ? (
        <Button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={
            unreadCount > 0
              ? `Open chat (${unreadCount} unread messages)`
              : "Open chat"
          }
          className="relative rounded-full w-12 h-12 bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-xl"
        >
          <MessageCircle className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-amber-400 text-slate-950 font-bold text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      ) : (
        <Card className="w-[min(calc(100vw-2rem),320px)] h-96 flex flex-col bg-card/95 backdrop-blur-md border border-white/15 shadow-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between py-2.5 px-3.5 border-b border-white/10 shrink-0">
            <CardTitle className="text-sm font-semibold text-foreground">
              Match Chat
            </CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
              className="h-9 w-9 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="flex flex-col flex-1 min-h-0 p-0">
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground text-xs mt-6">
                  No messages yet. Say hello to your opponent!
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isOwnMessage = msg.sender === playerColor;
                  return (
                    <div
                      key={`${msg.timestamp}-${index}`}
                      className={`flex ${
                        isOwnMessage ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div className="flex flex-col max-w-[80%]">
                        {!isOwnMessage && (
                          <span className="text-[11px] text-muted-foreground mb-0.5 ml-1 truncate">
                            {msg.senderName}
                          </span>
                        )}
                        <div
                          className={`px-3 py-2 rounded-xl text-sm break-words ${
                            isOwnMessage
                              ? "bg-emerald-500 text-slate-950 font-medium"
                              : "bg-secondary text-foreground"
                          }`}
                        >
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-2.5 border-t border-white/10 flex gap-2 shrink-0 bg-background/40">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                aria-label="Chat message"
                className="flex-1 bg-secondary/80 border-white/10 text-foreground placeholder:text-muted-foreground"
                maxLength={200}
              />
              <Button
                type="button"
                onClick={sendMessage}
                size="icon"
                aria-label="Send message"
                disabled={!message.trim()}
                className="h-10 w-10 shrink-0 bg-emerald-500 hover:bg-emerald-400 text-slate-950"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

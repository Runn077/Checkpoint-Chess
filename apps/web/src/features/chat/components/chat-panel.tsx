// Next.js: this file runs in the browser because it keeps the conversation.
"use client";

import { useChat } from "@ai-sdk/react";
import { useRef, useState } from "react";
import { messageText } from "../message-text";
import { ChatError } from "./chat-error";
import { EmptyChat } from "./empty-chat";
import { MessageForm } from "./message-form";
import { MessageList } from "./message-list";

/** The messages, with the message box always visible below them. */
export function ChatPanel() {
  // useChat sends messages to /api/chat and adds the reply as it arrives.
  const { messages, sendMessage, regenerate, stop, status, error } = useChat();
  const [draft, setDraft] = useState("");
  const messageBoxRef = useRef<HTMLTextAreaElement>(null);

  const isReplying = status === "submitted" || status === "streaming";
  const lastMessage = messages.at(-1);
  const hasReplyText =
    lastMessage?.role === "assistant" && messageText(lastMessage) !== "";

  function handleExampleSelect(prompt: string) {
    setDraft(prompt);
    messageBoxRef.current?.focus();
  }

  function handleSend() {
    sendMessage({ text: draft.trim() });
    setDraft("");
  }

  return (
    <section
      aria-label="Chat"
      className="flex size-full flex-col bg-card text-card-foreground"
    >
      {/* A reversed column stays scrolled to the newest message by itself. */}
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
        <div role="log" className="mb-auto flex flex-col gap-4">
          {messages.length === 0 ? (
            <EmptyChat onExampleSelect={handleExampleSelect} />
          ) : (
            <MessageList messages={messages} />
          )}
          {isReplying && !hasReplyText && (
            <p className="text-muted-foreground">Thinking</p>
          )}
          {error && <ChatError error={error} onRetry={() => regenerate()} />}
        </div>
      </div>
      <MessageForm
        draft={draft}
        onDraftChange={setDraft}
        onSend={handleSend}
        onStop={stop}
        isReplying={isReplying}
        messageBoxRef={messageBoxRef}
      />
    </section>
  );
}

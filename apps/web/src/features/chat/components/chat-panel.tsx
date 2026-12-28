// Next.js: this file runs in the browser because it keeps the unsent message.
"use client";

import { type ReactNode, useRef, useState } from "react";
import { chatEntries } from "../chat-entries";
import type { ToolChat } from "../hooks/use-tool-chat";
import { endsWithText } from "../message-parts";
import { ChatError } from "./chat-error";
import { EmptyChat } from "./empty-chat";
import { MessageForm } from "./message-form";
import { MessageList } from "./message-list";

type ChatPanelProps = {
  chat: ToolChat;
  /**
   * Buttons under the AI's newest reply. Older replies have none, so a button
   * always fits the current board.
   */
  replyActions?: ReactNode;
};

/** The messages, with the message box always visible below them. */
export function ChatPanel({ chat, replyActions }: ChatPanelProps) {
  const { messages, notes, sendText, retry, stop, isReplying, errorMessage } =
    chat;
  const [draft, setDraft] = useState("");
  const messageBoxRef = useRef<HTMLTextAreaElement>(null);

  const lastMessage = messages.at(-1);
  const isWriting =
    lastMessage?.role === "assistant" && endsWithText(lastMessage);
  const hasFinishedReply =
    lastMessage?.role === "assistant" && !isReplying && !errorMessage;

  function handleExampleSelect(prompt: string) {
    setDraft(prompt);
    messageBoxRef.current?.focus();
  }

  function handleSend() {
    sendText(draft.trim());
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
            <MessageList entries={chatEntries(messages, notes)} />
          )}
          {hasFinishedReply && (
            <div className="flex flex-wrap gap-2 empty:hidden">
              {replyActions}
            </div>
          )}
          {isReplying && !isWriting && (
            <p className="text-muted-foreground">Thinking</p>
          )}
          {errorMessage && <ChatError message={errorMessage} onRetry={retry} />}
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

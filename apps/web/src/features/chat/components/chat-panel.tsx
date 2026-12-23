// Next.js: this file runs in the browser because it keeps the text you type.
"use client";

import { useRef, useState } from "react";
import { EmptyChat } from "./empty-chat";
import { MessageForm } from "./message-form";

/** The messages, with the message box always visible below them. */
export function ChatPanel() {
  const [draft, setDraft] = useState("");
  const messageBoxRef = useRef<HTMLTextAreaElement>(null);

  function handleExampleSelect(prompt: string) {
    setDraft(prompt);
    messageBoxRef.current?.focus();
  }

  return (
    <section
      aria-label="Chat"
      className="flex size-full flex-col bg-card text-card-foreground"
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <EmptyChat onExampleSelect={handleExampleSelect} />
      </div>
      <MessageForm
        draft={draft}
        onDraftChange={setDraft}
        messageBoxRef={messageBoxRef}
      />
    </section>
  );
}

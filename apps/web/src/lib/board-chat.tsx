// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the chat to the board.
"use client";

import { getBoardState } from "@/features/board";
import { ChatPanel } from "@/features/chat";
import { toolHandlers } from "./tool-handlers";

/** The chat, with an AI that can see and change the board. */
export function BoardChat() {
  return (
    <ChatPanel toolHandlers={toolHandlers} getBoardState={getBoardState} />
  );
}

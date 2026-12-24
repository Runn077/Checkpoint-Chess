// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the chat to the board.
"use client";

import { useEffect } from "react";
import { getBoardState, useGameStore } from "@/features/board";
import { ChatPanel, useToolChat } from "@/features/chat";
import { useAutoPlay } from "@/features/engine";
import { toolHandlers } from "./tool-handlers";

/** The chat, with an AI that can see and change the board. */
export function BoardChat() {
  const chat = useToolChat({ toolHandlers, getBoardState });
  // One at a time: a reply is about the board it was sent, and it may move too.
  useAutoPlay({ isOnHold: chat.isReplying });

  // A running reply is about the old game, so it must not move in the new one.
  const { stop } = chat;
  useEffect(
    () =>
      useGameStore.subscribe(({ newGameCount }, previous) => {
        if (newGameCount !== previous.newGameCount) void stop();
      }),
    [stop],
  );

  return <ChatPanel chat={chat} />;
}

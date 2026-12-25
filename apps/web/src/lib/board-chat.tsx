// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the chat to the board.
"use client";

import { useEffect } from "react";
import { getBoardState, useGameStore } from "@/features/board";
import { ChatPanel, useToolChat } from "@/features/chat";
import { useAutoPlay } from "@/features/engine";
import {
  getPracticeState,
  NextMoveButton,
  PracticePanel,
  usePracticeReply,
} from "@/features/openings";
import { toolHandlers } from "./tool-handlers";

/** Everything the AI knows about the board. */
function getChatBoardState() {
  return { ...getBoardState(), practice: getPracticeState() };
}

/**
 * The chat, with an AI that can see and change the board. Opening practice
 * shows above it.
 */
export function BoardChat() {
  const chat = useToolChat({
    toolHandlers,
    getBoardState: getChatBoardState,
  });
  // One at a time: a reply is about the board it was sent, and it may move too.
  useAutoPlay({ isOnHold: chat.isReplying, ...usePracticeReply() });

  // A running reply is about the old game, so it must not move in the new one.
  const { stop } = chat;
  useEffect(
    () =>
      useGameStore.subscribe(({ newGameCount }, previous) => {
        if (newGameCount !== previous.newGameCount) void stop();
      }),
    [stop],
  );

  return (
    <div className="flex size-full flex-col">
      <PracticePanel onAsk={chat.sendText} canAsk={!chat.isReplying} />
      <div className="min-h-0 flex-1">
        <ChatPanel chat={chat} replyActions={<NextMoveButton />} />
      </div>
    </div>
  );
}

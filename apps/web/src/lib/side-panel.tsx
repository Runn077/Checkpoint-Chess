// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the chat to the board.
"use client";

import { useEffect, useRef } from "react";
import { getBoardState, useGameStore } from "@/features/board";
import { ChatPanel, useToolChat } from "@/features/chat";
import { useAutoPlay } from "@/features/engine";
import {
  getPracticeState,
  PracticeActions,
  PracticePanel,
  useNextMove,
  usePracticeNotes,
} from "@/features/openings";
import { GAME_TABS } from "./game-tabs";
import { type PanelTab, PanelTabs } from "./panel-tabs";
import { TABS, useSidePanelStore } from "./side-panel-store";
import { toolHandlers } from "./tool-handlers";

/** Everything the AI knows about the board. */
function getChatBoardState() {
  return { ...getBoardState(), practice: getPracticeState() };
}

/**
 * The tabs about the game and the chat, with an AI that can see and change the
 * board. Opening practice shows above the tabs.
 */
export function SidePanel() {
  const setTab = useSidePanelStore((state) => state.setTab);
  const chat = useToolChat({
    toolHandlers,
    getBoardState: getChatBoardState,
  });
  // One at a time: a reply is about the board it was sent, and it may move too.
  const { isChoosing, move } = useNextMove();
  useAutoPlay({ isOnHold: chat.isReplying || isChoosing, knownMove: move });
  usePracticeNotes(chat.addNote);

  // A running reply is about the old game, so it must not move in the new one.
  // React pauses effects while another page hides the board, and a game can be
  // opened from there. So this also compares when the board comes back.
  const gameCountRef = useRef(useGameStore.getState().newGameCount);
  const { stop } = chat;
  useEffect(() => {
    function stopOldReply() {
      const { newGameCount } = useGameStore.getState();
      if (newGameCount === gameCountRef.current) return;
      gameCountRef.current = newGameCount;
      void stop();
    }
    stopOldReply();
    return useGameStore.subscribe(stopOldReply);
  }, [stop]);

  function askInChat(question: string) {
    setTab(TABS.chat);
    void chat.sendText(question);
  }

  const chatTab: PanelTab = {
    id: TABS.chat,
    label: "Chat",
    content: <ChatPanel chat={chat} replyActions={<PracticeActions />} />,
    // Switching tabs keeps an unsent message.
    isKeptMounted: true,
  };

  return (
    <div className="flex size-full flex-col bg-card text-card-foreground">
      <PracticePanel onAsk={askInChat} canAsk={!chat.isReplying} />
      <PanelTabs tabs={[...GAME_TABS, chatTab]} />
    </div>
  );
}

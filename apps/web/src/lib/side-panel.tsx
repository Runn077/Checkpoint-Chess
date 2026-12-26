// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the chat to the board.
"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@checkpoint-chess/ui/components/tabs";
import { type ReactNode, useEffect, useRef } from "react";
import { getBoardState, useGameStore } from "@/features/board";
import { ChatPanel, useToolChat } from "@/features/chat";
import { useAutoPlay } from "@/features/engine";
import {
  getPracticeState,
  NextMoveButton,
  PracticePanel,
  usePracticeReply,
} from "@/features/openings";
import { TABS, useSidePanelStore } from "./side-panel-store";
import { toolHandlers } from "./tool-handlers";

/** Everything the AI knows about the board. */
function getChatBoardState() {
  return { ...getBoardState(), practice: getPracticeState() };
}

type SidePanelProps = {
  /** What the Analysis tab shows about the game. */
  analysis: ReactNode;
};

/**
 * The analysis and the chat in two tabs, with an AI that can see and change the
 * board. Opening practice shows above both.
 */
export function SidePanel({ analysis }: SidePanelProps) {
  const { tab, setTab } = useSidePanelStore();
  const chat = useToolChat({
    toolHandlers,
    getBoardState: getChatBoardState,
  });
  // One at a time: a reply is about the board it was sent, and it may move too.
  useAutoPlay({ isOnHold: chat.isReplying, ...usePracticeReply() });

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

  return (
    <div className="flex size-full flex-col bg-card text-card-foreground">
      <PracticePanel onAsk={askInChat} canAsk={!chat.isReplying} />
      <Tabs
        value={tab}
        onValueChange={setTab}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabsList aria-label="Side panel">
          <TabsTrigger value={TABS.analysis}>Analysis</TabsTrigger>
          <TabsTrigger value={TABS.chat}>Chat</TabsTrigger>
        </TabsList>
        <TabsContent
          value={TABS.analysis}
          // The padding keeps the current move out from under the game graph,
          // which stays at the top while the rest scrolls.
          className="flex min-h-0 flex-1 scroll-pt-24 flex-col overflow-y-auto"
        >
          {analysis}
        </TabsContent>
        {/* Stays mounted, so switching tabs keeps an unsent message. */}
        <TabsContent value={TABS.chat} forceMount className="min-h-0 flex-1">
          <ChatPanel chat={chat} replyActions={<NextMoveButton />} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

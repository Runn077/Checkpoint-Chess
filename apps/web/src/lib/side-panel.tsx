// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the chat to the board.
"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@chess-chat/ui/components/tabs";
import { type ReactNode, useEffect, useState } from "react";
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

const TABS = { analysis: "analysis", chat: "chat" } as const;

type SidePanelProps = {
  /** What the Analysis tab shows about the game. */
  analysis: ReactNode;
};

/**
 * The analysis and the chat in two tabs, with an AI that can see and change the
 * board. Opening practice shows above both.
 */
export function SidePanel({ analysis }: SidePanelProps) {
  const [tab, setTab] = useState<string>(TABS.chat);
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
          className="flex min-h-0 flex-1 flex-col"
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

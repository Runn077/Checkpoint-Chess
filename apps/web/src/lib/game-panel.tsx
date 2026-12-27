// Next.js: this file runs in the browser because Stockfish moves by itself here.
"use client";

import { useAutoPlay } from "@/features/engine";
import { GAME_TABS } from "./game-tabs";
import { PanelTabs } from "./panel-tabs";

/**
 * The side panel when the LLM is turned off: the tabs about the game without
 * the chat. Opening practice starts from the chat, so it is left out too.
 */
export function GamePanel() {
  useAutoPlay({ isOnHold: false, knownMove: null, isWaitingForPerson: false });

  return (
    <div className="flex size-full flex-col bg-card text-card-foreground">
      <PanelTabs tabs={GAME_TABS} />
    </div>
  );
}

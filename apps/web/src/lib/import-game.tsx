// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects importing to the rest.
"use client";

import type { PlayedMove } from "@chess-chat/chess-core";
import { useGameStore } from "@/features/board";
import { ImportGameButton } from "@/features/import-game";
import { stopPractice } from "@/features/openings";
import { TABS, useSidePanelStore } from "./side-panel-store";

/** Puts a game on the board, ready to step through with its ratings. */
function reviewGame(moves: PlayedMove[]) {
  // The game wasn't played to practice an opening, so don't compare them.
  stopPractice();
  useGameStore.getState().openGame(moves);
  useSidePanelStore.getState().setTab(TABS.analysis);
}

/** The button that imports a game and shows its analysis. */
export function ImportGame() {
  return <ImportGameButton onImport={reviewGame} />;
}

import type { FinishedGame } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { stopPractice } from "@/features/openings";
import { TABS, useSidePanelStore } from "./side-panel-store";

/** Puts a game on the board, ready to step through with its ratings. */
export function reviewGame(game: FinishedGame) {
  // The game wasn't played to practice an opening, so don't compare them.
  stopPractice();
  useGameStore.getState().openGame(game);
  useSidePanelStore.getState().setTab(TABS.analysis);
}

// Next.js: this file runs in the browser because it reacts to the game. It says
// so itself because page.tsx, on the server, also imports this feature.
"use client";

import { useEffect } from "react";
import { startAutoMove, useAiTurnFen } from "../auto-play";
import { useAutoPlayStore } from "../store";

type AutoPlayOptions = {
  /** Holds the AI's moves, such as while a chat reply may change the board. */
  isPaused: boolean;
};

/** Lets Stockfish move whenever it's the turn of a side the AI plays. */
export function useAutoPlay({ isPaused }: AutoPlayOptions) {
  const fen = useAiTurnFen();
  const hasFailed = useAutoPlayStore(({ failedFen }) => failedFen === fen);

  // A move, an undo or another side changes the position to play, and React
  // then cancels the search that no longer fits.
  useEffect(() => {
    if (fen === null || isPaused || hasFailed) return;
    return startAutoMove(fen);
  }, [fen, isPaused, hasFailed]);
}

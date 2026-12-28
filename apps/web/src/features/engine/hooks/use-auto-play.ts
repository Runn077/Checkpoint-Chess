// Next.js: this file runs in the browser because it reacts to the game. It says
// so itself because page.tsx, on the server, also imports this feature.
"use client";

import { useEffect } from "react";
import { startAutoMove, startKnownMove, useFenToPlay } from "../auto-play";
import { useAutoPlayStore } from "../store";

type AutoPlayOptions = {
  /** Holds Stockfish's moves, such as while a chat reply may change the board. */
  isOnHold: boolean;
  /** Played instead of Stockfish's choice, such as an opening's next move. */
  knownMove: string | null;
};

/** Moves on the AI's turn, or when the person asks for a move. */
export function useAutoPlay({ isOnHold, knownMove }: AutoPlayOptions) {
  const fen = useFenToPlay();
  const hasFailed = useAutoPlayStore(({ failedFen }) => failedFen === fen);

  // A move, an undo or another side changes the position to play, and React
  // then cancels the search that no longer fits.
  useEffect(() => {
    if (fen === null || isOnHold || hasFailed) return;
    return knownMove === null
      ? startAutoMove(fen)
      : startKnownMove(fen, knownMove);
  }, [fen, isOnHold, hasFailed, knownMove]);
}

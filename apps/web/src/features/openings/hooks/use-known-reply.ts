// Next.js: this file runs in the browser because it follows the game.
"use client";

import { usePractice } from "./use-practice";

/** The opening's next move, or null where Stockfish chooses instead. */
export function useKnownReply(): string | null {
  const progress = usePractice()?.progress;
  return progress?.status === "following"
    ? (progress.knownMoves[0]?.san ?? null)
    : null;
}

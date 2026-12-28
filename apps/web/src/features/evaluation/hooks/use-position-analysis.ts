// Next.js: this file runs in the browser because it starts searches. It says so
// itself because board-screen.tsx, on the server, also imports this feature.
"use client";

import { isGameOver } from "@checkpoint-chess/chess-core";
import { useEffect } from "react";
import { analyzePosition } from "../analyze-position";
import { useEvaluationStore } from "../store";

/**
 * Has Stockfish analyze a position, and gives what it finds. Null while it is
 * thinking, when the game is over, and for no position. Use it once for a
 * position at a time, because each use starts a search of its own.
 */
export function usePositionAnalysis(fen: string | null) {
  const analysis = useEvaluationStore((state) =>
    fen === null ? null : (state.analyses.get(fen) ?? null),
  );
  const hasFailed = useEvaluationStore(
    (state) => fen !== null && state.failedFens.has(fen),
  );
  const retry = useEvaluationStore((state) => state.retryFailed);
  const isNeeded = !analysis && !hasFailed;

  useEffect(() => {
    if (fen === null || !isNeeded || isGameOver(fen)) return;
    const search = new AbortController();
    // The answer arrives through the store.
    void analyzePosition(fen, search.signal);
    return () => search.abort();
  }, [fen, isNeeded]);

  return { analysis, hasFailed: hasFailed && !analysis, retry };
}

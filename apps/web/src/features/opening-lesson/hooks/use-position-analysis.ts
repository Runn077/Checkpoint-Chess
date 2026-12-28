import { useEffect } from "react";
import { analyzePosition, useEvaluationStore } from "@/features/evaluation";

/**
 * What Stockfish finds in a position. Null while it is thinking, and for no
 * position, such as when the game is over.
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
    if (fen === null || !isNeeded) return;
    const search = new AbortController();
    // The answer arrives through the store.
    void analyzePosition(fen, search.signal);
    return () => search.abort();
  }, [fen, isNeeded]);

  return { analysis, hasFailed: hasFailed && !analysis, retry };
}

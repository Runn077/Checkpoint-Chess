import { useEffect } from "react";
import { allMoves, useGameStore } from "@/features/board";
import { evaluatePosition } from "@/features/engine";
import { nextFenToAnalyze } from "../next-fen";
import { useEvaluationStore } from "../store";

/** Has Stockfish analyze every position. Use it in one component only. */
export function useAnalyzeGame() {
  const { analyses, failedFens, addAnalysis, addFailure } =
    useEvaluationStore();
  const nextFen = useGameStore((game) =>
    nextFenToAnalyze(
      { fen: game.fen, moves: allMoves(game) },
      (fen) => analyses.has(fen) || failedFens.has(fen),
    ),
  );

  useEffect(() => {
    if (nextFen === null) return;
    const search = new AbortController();
    void evaluatePosition(nextFen, search.signal).then((result) => {
      if (result.ok) {
        // Worth keeping even if the board has moved on, for the move ratings.
        addAnalysis(nextFen, result.value);
      } else if (!search.signal.aborted) {
        console.error(result.error);
        addFailure(nextFen);
      }
    });
    return () => search.abort();
  }, [nextFen, addAnalysis, addFailure]);
}

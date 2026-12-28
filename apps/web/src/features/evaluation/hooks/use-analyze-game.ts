import { useEffect } from "react";
import { allMoves, useGameStore } from "@/features/board";
import { analyzePosition } from "../analyze-position";
import { nextFenToAnalyze } from "../next-fen";
import { useEvaluationStore } from "../store";

/** Has Stockfish analyze every position. Use it in one component only. */
export function useAnalyzeGame() {
  const { analyses, failedFens } = useEvaluationStore();
  const nextFen = useGameStore((game) =>
    nextFenToAnalyze(
      { fen: game.fen, moves: allMoves(game) },
      (fen) => analyses.has(fen) || failedFens.has(fen),
    ),
  );

  useEffect(() => {
    if (nextFen === null) return;
    const search = new AbortController();
    void analyzePosition(nextFen, search.signal);
    return () => search.abort();
  }, [nextFen]);
}

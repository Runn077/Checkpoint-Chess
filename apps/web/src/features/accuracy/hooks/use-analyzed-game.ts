import type { AnalyzedMove } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { analyzedMoves, movesThatCount } from "../analyzed-moves";

type AnalyzedGame = {
  /** The moves from the start up to where Stockfish has got. */
  moves: AnalyzedMove[];
  /** Whether they are the whole game, or why they aren't yet. */
  status: "complete" | "analyzing" | "failed";
};

/**
 * What Stockfish found in the whole game, including the moves taken back, so
 * stepping through a game doesn't change it. Null without any moves.
 */
export function useAnalyzedGame(): AnalyzedGame | null {
  const moves = useGameStore((state) => state.moves);
  const undoneMoves = useGameStore((state) => state.undoneMoves);
  const analyses = useEvaluationStore((state) => state.analyses);
  const failedFens = useEvaluationStore((state) => state.failedFens);

  return useMemo(() => {
    const gameMoves = movesThatCount([...moves, ...undoneMoves]);
    if (gameMoves.length === 0) return null;

    const analyzed = analyzedMoves(gameMoves, analyses);
    const hasFailed = gameMoves.some(
      ({ fenBefore, fenAfter }) =>
        failedFens.has(fenBefore) || failedFens.has(fenAfter),
    );
    const isComplete = analyzed.length === gameMoves.length;
    const missingStatus = hasFailed ? "failed" : "analyzing";
    return {
      moves: analyzed,
      status: isComplete ? "complete" : missingStatus,
    };
  }, [moves, undoneMoves, analyses, failedFens]);
}

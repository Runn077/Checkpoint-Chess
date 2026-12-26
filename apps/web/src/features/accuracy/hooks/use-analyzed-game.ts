import type { AnalyzedMove } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { useGameLines } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { analyzedMoves, movesThatCount } from "../analyzed-moves";

type AnalyzedGame = {
  /** The moves from the start up to where Stockfish has got. */
  moves: AnalyzedMove[];
  /** Whether they are the whole game, or why they aren't yet. */
  status: "complete" | "analyzing" | "failed";
};

/**
 * What Stockfish found in the whole game, including the moves taken back but not
 * a branch, so stepping through a game or trying a move doesn't change it. Null without any moves.
 */
export function useAnalyzedGame(): AnalyzedGame | null {
  const { gameMoves } = useGameLines();
  const analyses = useEvaluationStore((state) => state.analyses);
  const failedFens = useEvaluationStore((state) => state.failedFens);

  return useMemo(() => {
    const moves = movesThatCount(gameMoves);
    if (moves.length === 0) return null;

    const analyzed = analyzedMoves(moves, analyses);
    const hasFailed = moves.some(
      ({ fenBefore, fenAfter }) =>
        failedFens.has(fenBefore) || failedFens.has(fenAfter),
    );
    const isComplete = analyzed.length === moves.length;
    const missingStatus = hasFailed ? "failed" : "analyzing";
    return {
      moves: analyzed,
      status: isComplete ? "complete" : missingStatus,
    };
  }, [gameMoves, analyses, failedFens]);
}

import { type GameAccuracy, gameAccuracy } from "@chess-chat/chess-core";
import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { analyzedMoves, movesThatCount } from "../analyzed-moves";

type GameAccuracyState = GameAccuracy & {
  /** Whether it covers the whole game, or why it doesn't yet. */
  status: "complete" | "analyzing" | "failed";
};

/**
 * Each side's accuracy in the whole game, including the moves taken back, so
 * stepping through a game doesn't change it. Null without any moves.
 */
export function useGameAccuracy(): GameAccuracyState | null {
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
      ...gameAccuracy(analyzed),
      status: isComplete ? "complete" : missingStatus,
    };
  }, [moves, undoneMoves, analyses, failedFens]);
}

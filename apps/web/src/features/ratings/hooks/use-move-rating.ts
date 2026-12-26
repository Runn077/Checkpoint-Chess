import {
  finalEvaluation,
  isOpeningMove,
  type PlayedMove,
  rateMove,
} from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { useEvaluationStore } from "@/features/evaluation";
import { useOpeningIndexStore } from "@/features/openings";
import type { RatingState } from "../rating-looks";

/**
 * Rates a move from what Stockfish found before and after it. It is worked out
 * from the positions, so undo, redo and jumping can't lose it.
 */
export function useMoveRating(move: PlayedMove): RatingState {
  const { fenBefore, fenAfter } = move;
  const before = useEvaluationStore(({ analyses }) => analyses.get(fenBefore));
  const after = useEvaluationStore(({ analyses }) => analyses.get(fenAfter));
  const hasFailed = useEvaluationStore(
    ({ failedFens }) => failedFens.has(fenBefore) || failedFens.has(fenAfter),
  );
  const openings = useOpeningIndexStore((state) => state.result);

  return useMemo(() => {
    // A move after a draw has nothing to compare it with.
    if (hasFailed || finalEvaluation(fenBefore)) return "unrated";
    const evaluationAfter = finalEvaluation(fenAfter) ?? after?.evaluation;
    if (!before || !evaluationAfter || !openings) return "analyzing";
    return rateMove({
      move,
      before,
      after: evaluationAfter,
      // Without the openings list, the other ratings still work.
      isOpeningMove: openings.ok && isOpeningMove(openings.value, move),
    });
  }, [move, fenBefore, fenAfter, before, after, hasFailed, openings]);
}

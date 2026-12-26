import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { useEvaluationStore } from "@/features/evaluation";
import { useOpeningIndexStore } from "@/features/openings";
import { cachedMoveRating } from "../cached-move-rating";
import type { RatingState } from "../rating-looks";

/** The ratings of several moves, in the same order. */
export function useMoveRatings(moves: PlayedMove[]): RatingState[] {
  const analyses = useEvaluationStore((state) => state.analyses);
  const failedFens = useEvaluationStore((state) => state.failedFens);
  const openings = useOpeningIndexStore((state) => state.result);

  return useMemo(
    () =>
      moves.map((move) =>
        cachedMoveRating(move, {
          before: analyses.get(move.fenBefore),
          after: analyses.get(move.fenAfter)?.evaluation,
          hasFailed:
            failedFens.has(move.fenBefore) || failedFens.has(move.fenAfter),
          openings,
        }),
      ),
    [moves, analyses, failedFens, openings],
  );
}

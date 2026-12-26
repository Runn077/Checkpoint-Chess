import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useEvaluationStore } from "@/features/evaluation";
import { useOpeningIndexStore } from "@/features/openings";
import { cachedMoveRating } from "../cached-move-rating";
import type { RatingState } from "../rating-looks";

/**
 * A move's rating. It is worked out from the positions, so undo, redo and
 * jumping can't lose it.
 */
export function useMoveRating(move: PlayedMove): RatingState {
  const { fenBefore, fenAfter } = move;
  const before = useEvaluationStore(({ analyses }) => analyses.get(fenBefore));
  const after = useEvaluationStore(
    ({ analyses }) => analyses.get(fenAfter)?.evaluation,
  );
  const hasFailed = useEvaluationStore(
    ({ failedFens }) => failedFens.has(fenBefore) || failedFens.has(fenAfter),
  );
  const openings = useOpeningIndexStore((state) => state.result);

  return cachedMoveRating(move, { before, after, hasFailed, openings });
}

// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { useAllMoves } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";

/** Shows when Stockfish couldn't rate some of the moves. Otherwise nothing. */
export function RatingError() {
  const moves = useAllMoves();
  const failedFens = useEvaluationStore((state) => state.failedFens);
  const retryFailed = useEvaluationStore((state) => state.retryFailed);
  const hasFailed = moves.some(
    ({ fenBefore, fenAfter }) =>
      failedFens.has(fenBefore) || failedFens.has(fenAfter),
  );
  if (!hasFailed) return null;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-2 px-4 pt-4 text-sm"
    >
      <p className="text-destructive">Some moves couldn't be rated.</p>
      <Button variant="secondary" onClick={retryFailed}>
        Try again
      </Button>
    </div>
  );
}

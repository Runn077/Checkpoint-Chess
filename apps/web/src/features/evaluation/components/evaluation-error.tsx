// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "../store";

/** Shows when Stockfish couldn't score the position. Otherwise nothing. */
export function EvaluationError() {
  const fen = useGameStore((state) => state.fen);
  const hasFailed = useEvaluationStore(({ failedFens }) => failedFens.has(fen));
  const retryFailed = useEvaluationStore((state) => state.retryFailed);
  if (!hasFailed) return null;

  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      <p className="text-destructive">No score.</p>
      <Button variant="secondary" onClick={retryFailed}>
        Try again
      </Button>
    </div>
  );
}

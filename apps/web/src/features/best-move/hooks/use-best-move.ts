import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { type BestMove, readBestMove } from "../read-best-move";
import { useBestMoveStore } from "../store";

/** The best move on the board, and whether the person wants to see it. */
export function useBestMove(): BestMove {
  const game = useGameStore();
  const evaluation = useEvaluationStore();
  const askedAfter = useBestMoveStore((state) => state.askedAfter);
  return useMemo(
    () => readBestMove(game, evaluation, askedAfter),
    [game, evaluation, askedAfter],
  );
}

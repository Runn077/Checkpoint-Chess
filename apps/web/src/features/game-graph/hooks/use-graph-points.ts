import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { useMoveRatings } from "@/features/ratings";
import { graphPoints } from "../graph-points";

/** The whole game as points, including the moves that were taken back. */
export function useGraphPoints() {
  const moves = useGameStore((state) => state.moves);
  const undoneMoves = useGameStore((state) => state.undoneMoves);
  const analyses = useEvaluationStore((state) => state.analyses);
  const allMoves = useMemo(
    () => [...moves, ...undoneMoves],
    [moves, undoneMoves],
  );
  const ratings = useMoveRatings(allMoves);

  return useMemo(
    () => graphPoints(allMoves, ratings, analyses),
    [allMoves, ratings, analyses],
  );
}

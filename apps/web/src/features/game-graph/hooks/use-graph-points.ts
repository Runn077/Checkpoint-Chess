import { useMemo } from "react";
import { useGameLines } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { useMoveRatings } from "@/features/ratings";
import { graphPoints } from "../graph-points";

/** The whole game as points, including the moves that were taken back but not a branch. */
export function useGraphPoints() {
  const { gameMoves } = useGameLines();
  const analyses = useEvaluationStore((state) => state.analyses);
  const ratings = useMoveRatings(gameMoves);

  return useMemo(
    () => graphPoints(gameMoves, ratings, analyses),
    [gameMoves, ratings, analyses],
  );
}

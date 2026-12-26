import {
  type Evaluation,
  finalEvaluation,
  type PlayedMove,
  type PositionAnalysis,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import type { RatingState } from "@/features/ratings";

/** One position of the game, from the start to the one after the last move. */
export type GraphPoint = {
  /** How many moves led to it, which is also its place from left to right. */
  moveCount: number;
  /** The move that led to it, such as "3. Bc4". Null at the start. */
  label: string | null;
  rating: RatingState;
  /** Null until Stockfish has looked at the position, or if it failed. */
  evaluation: Evaluation | null;
};

/** The game as points, given its moves and their ratings in the same order. */
export function graphPoints(
  moves: PlayedMove[],
  ratings: RatingState[],
  analyses: ReadonlyMap<string, PositionAnalysis>,
): GraphPoint[] {
  const evaluationOf = (fen: string) =>
    analyses.get(fen)?.evaluation ?? finalEvaluation(fen);

  return [
    {
      moveCount: 0,
      label: null,
      rating: "unrated",
      evaluation: evaluationOf(STARTING_FEN),
    },
    ...moves.map(({ label, fenAfter }, index) => ({
      moveCount: index + 1,
      label,
      rating: ratings[index] ?? "unrated",
      evaluation: evaluationOf(fenAfter),
    })),
  ];
}

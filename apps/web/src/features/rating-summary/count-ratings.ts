import {
  isWhiteMove,
  MOVE_RATINGS,
  type MoveRating,
  type PlayedMove,
} from "@checkpoint-chess/chess-core";
import type { RatingState } from "@/features/ratings";

type RatingCount = { rating: MoveRating; white: number; black: number };

/**
 * How many of each side's moves got each rating, given the ratings in the order
 * of the moves. Moves without a rating yet are left out.
 */
export function countRatings(
  moves: PlayedMove[],
  ratings: RatingState[],
): RatingCount[] {
  const whiteRatings = ratings.filter((_, index) => isWhiteAt(moves, index));
  const blackRatings = ratings.filter((_, index) => !isWhiteAt(moves, index));
  return MOVE_RATINGS.map((rating) => ({
    rating,
    white: countOf(rating, whiteRatings),
    black: countOf(rating, blackRatings),
  }));
}

function isWhiteAt(moves: PlayedMove[], index: number): boolean {
  const move = moves[index];
  return move !== undefined && isWhiteMove(move);
}

function countOf(rating: MoveRating, ratings: RatingState[]): number {
  return ratings.filter((other) => other === rating).length;
}

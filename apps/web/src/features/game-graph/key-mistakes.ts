import type { RatingState } from "@/features/ratings";
import type { GraphPoint } from "./graph-points";

/** The ratings that stand out in the graph. Inaccuracies would crowd it. */
const KEY_RATINGS = ["mistake", "blunder"] as const;

export type KeyRating = (typeof KEY_RATINGS)[number];

export type KeyMistake = GraphPoint & { rating: KeyRating };

/** The moves that gave away a good part of the chance to win. */
export function keyMistakes(points: GraphPoint[]): KeyMistake[] {
  return points.filter(isKeyMistake);
}

function isKeyMistake(point: GraphPoint): point is KeyMistake {
  return isKeyRating(point.rating);
}

function isKeyRating(rating: RatingState): rating is KeyRating {
  return KEY_RATINGS.some((keyRating) => keyRating === rating);
}

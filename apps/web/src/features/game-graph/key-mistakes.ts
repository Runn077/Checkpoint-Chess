import { isKeyRating, type KeyRating } from "@/features/ratings";
import type { GraphPoint } from "./graph-points";

export type KeyMistake = GraphPoint & { rating: KeyRating };

/** The moves that gave away a good part of the chance to win. */
export function keyMistakes(points: GraphPoint[]): KeyMistake[] {
  return points.filter(isKeyMistake);
}

function isKeyMistake(point: GraphPoint): point is KeyMistake {
  return isKeyRating(point.rating);
}

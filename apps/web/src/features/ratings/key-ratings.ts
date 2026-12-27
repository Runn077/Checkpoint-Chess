import type { RatingState } from "./rating-looks";

/** The ratings worth going back to. Inaccuracies would be too many. */
const KEY_RATINGS = ["mistake", "blunder"] as const;

export type KeyRating = (typeof KEY_RATINGS)[number];

/** Whether a move gave away a good part of the chance to win. */
export function isKeyRating(rating: RatingState): rating is KeyRating {
  return KEY_RATINGS.some((keyRating) => keyRating === rating);
}

import type { Rating, RatingLimits } from "./uci";

/** The typed rating if Stockfish supports it, or null, such as when half typed. */
export function ratingInRange(
  digits: string,
  { min, max }: RatingLimits,
): number | null {
  const rating = Number(digits);
  return rating >= min && rating <= max ? rating : null;
}

/** The closest rating Stockfish supports. An empty box means full strength. */
export function nearestRating(
  digits: string,
  { min, max }: RatingLimits,
): Rating {
  if (digits === "") return null;
  return Math.min(Math.max(Number(digits), min), max);
}

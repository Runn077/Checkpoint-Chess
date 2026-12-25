import type { Rating, RatingLimits } from "./uci";

/** Fine enough for round numbers. The ratings are approximate anyway. */
export const RATING_STEP = 10;

/** The end of the slider: one step past the highest rating. */
export function fullStrengthPosition({ min, max }: RatingLimits): number {
  const stepsToHighest = Math.floor((max - min) / RATING_STEP);
  return min + (stepsToHighest + 1) * RATING_STEP;
}

export function ratingToPosition(rating: Rating, limits: RatingLimits): number {
  return rating ?? fullStrengthPosition(limits);
}

export function positionToRating(
  position: number,
  limits: RatingLimits,
): Rating {
  return position > limits.max ? null : position;
}

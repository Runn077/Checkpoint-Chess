import { type RatingState, ratingLook } from "../rating-looks";

type RatingLabelProps = {
  rating: RatingState;
};

/** A move's rating in one word. Without a rating it shows nothing. */
export function RatingLabel({ rating }: RatingLabelProps) {
  const { name, color } = ratingLook(rating);
  if (name === null) return null;
  return (
    // The background keeps the colors readable on the color of the current move.
    <span className={`rounded-sm bg-card px-1 font-sans text-xs ${color}`}>
      {name}
    </span>
  );
}

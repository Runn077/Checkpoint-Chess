import { type RatingState, ratingLook } from "../rating-looks";
import { RatingLabel } from "./rating-label";

type RatingMarkProps = {
  rating: RatingState;
};

/**
 * A move's rating for a long list: a dot for the moves that went well, so the
 * words of the others stand out. Its name is there for screen readers and hover.
 */
export function RatingMark({ rating }: RatingMarkProps) {
  const { name, color, isQuiet } = ratingLook(rating);
  if (!isQuiet || name === null) return <RatingLabel rating={rating} />;
  return (
    <span
      role="img"
      aria-label={name}
      className={`mx-1 size-2 shrink-0 rounded-full bg-current ${color}`}
    />
  );
}

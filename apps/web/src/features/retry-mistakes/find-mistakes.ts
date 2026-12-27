import { isKeyRating, type RatingState } from "@/features/ratings";

export type Side = "white" | "black";

/** Every game starts with White's move, so the sides take turns from there. */
const FIRST_MOVE = { white: 0, black: 1 };

/** Where one side's mistakes and blunders are in the game's ratings. */
export function findMistakes(ratings: RatingState[], side: Side): number[] {
  return ratings.flatMap((rating, index) =>
    index % 2 === FIRST_MOVE[side] && isKeyRating(rating) ? [index] : [],
  );
}

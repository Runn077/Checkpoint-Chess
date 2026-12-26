import type { MoveRating } from "@checkpoint-chess/chess-core";

/** A move's rating, or why it has none yet. */
export type RatingState = MoveRating | "analyzing" | "unrated";

type RatingLook = {
  name: string;
  /** Explains the name to people new to chess. */
  description: string;
  color: string;
};

const QUIET_COLOR = "text-muted-foreground";

/** What people see for each rating. The words differ, so color isn't needed. */
const RATING_LOOKS: Record<MoveRating, RatingLook> = {
  textbook: {
    name: "Textbook",
    description: "A known opening move",
    color: "text-rating-textbook",
  },
  best: {
    name: "Best",
    description: "The move Stockfish would play",
    color: "text-rating-best",
  },
  good: {
    name: "Good",
    description: "About as strong as the best move",
    color: "text-rating-good",
  },
  inaccuracy: {
    name: "Inaccuracy",
    description: "Gives away a little of the chance to win",
    color: "text-rating-inaccuracy",
  },
  mistake: {
    name: "Mistake",
    description: "Gives away a good part of the chance to win",
    color: "text-rating-mistake",
  },
  blunder: {
    name: "Blunder",
    description: "Gives away much of the chance to win",
    color: "text-rating-blunder",
  },
};

const ANALYZING_LOOK = {
  name: "Analyzing",
  description: undefined,
  color: QUIET_COLOR,
};

const UNRATED_LOOK = { name: null, description: undefined, color: QUIET_COLOR };

export function ratingLook(rating: RatingState) {
  if (rating === "analyzing") return ANALYZING_LOOK;
  if (rating === "unrated") return UNRATED_LOOK;
  return RATING_LOOKS[rating];
}

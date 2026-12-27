import type { MoveRating } from "@checkpoint-chess/chess-core";

/** A move's rating, or why it has none yet. */
export type RatingState = MoveRating | "analyzing" | "unrated";

type RatingLook = {
  name: string;
  /** Explains the name to people new to chess. */
  description: string;
  color: string;
  /** Whether the move went well, so a long list shows only a dot. */
  isQuiet: boolean;
};

const MUTED_COLOR = "text-muted-foreground";

/** What people see for each rating. */
const RATING_LOOKS: Record<MoveRating, RatingLook> = {
  textbook: {
    name: "Textbook",
    description: "A known opening move",
    color: "text-rating-textbook",
    isQuiet: true,
  },
  best: {
    name: "Best",
    description: "The move Stockfish would play",
    color: "text-rating-best",
    isQuiet: true,
  },
  good: {
    name: "Good",
    description: "About as strong as the best move",
    color: "text-rating-good",
    isQuiet: true,
  },
  inaccuracy: {
    name: "Inaccuracy",
    description: "Gives away a little of the chance to win",
    color: "text-rating-inaccuracy",
    isQuiet: false,
  },
  mistake: {
    name: "Mistake",
    description: "Gives away a good part of the chance to win",
    color: "text-rating-mistake",
    isQuiet: false,
  },
  blunder: {
    name: "Blunder",
    description: "Gives away much of the chance to win",
    color: "text-rating-blunder",
    isQuiet: false,
  },
};

const ANALYZING_LOOK = {
  name: "Analyzing",
  description: undefined,
  color: MUTED_COLOR,
  isQuiet: false,
};

const UNRATED_LOOK = {
  name: null,
  description: undefined,
  color: MUTED_COLOR,
  isQuiet: false,
};

export function ratingLook(rating: RatingState) {
  if (rating === "analyzing") return ANALYZING_LOOK;
  if (rating === "unrated") return UNRATED_LOOK;
  return RATING_LOOKS[rating];
}

import { type GameMove, sharedLength } from "@/features/board";
import type { RatingState } from "@/features/ratings";

/** What the person has done about the mistake. */
export type Attempt =
  /** The board shows the position before it. */
  | { kind: "open" }
  /** They tried this move instead. */
  | { kind: "tried"; move: GameMove }
  /** They played the game's own move again. */
  | { kind: "repeated" }
  /** They went to another position. */
  | { kind: "away" };

/** Works out from the moves on the board how the retry is going. */
export function readAttempt(
  moves: GameMove[],
  game: GameMove[],
  mistake: number,
): Attempt {
  if (sharedLength(moves, game) < mistake) return { kind: "away" };
  if (moves.length === mistake) return { kind: "open" };
  const move = moves[mistake];
  if (!move) return { kind: "away" };
  if (move !== game[mistake]) return { kind: "tried", move };
  return { kind: moves.length === mistake + 1 ? "repeated" : "away" };
}

export type Verdict = "right" | "wrong" | "checking" | "unchecked";

const VERDICTS: Record<RatingState, Verdict> = {
  best: "right",
  good: "right",
  textbook: "right",
  inaccuracy: "wrong",
  mistake: "wrong",
  blunder: "wrong",
  analyzing: "checking",
  unrated: "unchecked",
};

/** Whether a move is good enough, from Stockfish's rating of it. */
export function verdictOn(rating: RatingState): Verdict {
  return VERDICTS[rating];
}

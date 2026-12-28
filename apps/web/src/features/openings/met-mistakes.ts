import { type PlayedMove, positionKey } from "@checkpoint-chess/chess-core";
import type { MetMistakes, PracticeStore } from "./store";

type MadeMove = Pick<PlayedMove, "fenAfter">;

const NO_MISTAKES: MetMistakes = new Map();

/** The common mistakes so far. None while the opponent plays the main line. */
export function readMetMistakes({
  opponentPlay,
  metMistakes,
}: PracticeStore): MetMistakes {
  return opponentPlay === "commonMistakes" ? metMistakes : NO_MISTAKES;
}

/** The part of players that make this common mistake, or null if it isn't one. */
export function mistakeShare(
  metMistakes: MetMistakes,
  move: MadeMove | undefined,
): number | null {
  return move ? (metMistakes.get(positionKey(move.fenAfter)) ?? null) : null;
}

/** Whether the opponent made a common mistake at some point in the game. */
export function hasMistake(
  metMistakes: MetMistakes,
  moves: MadeMove[],
): boolean {
  return moves.some((move) => mistakeShare(metMistakes, move) !== null);
}

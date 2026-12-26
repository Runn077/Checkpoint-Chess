import {
  type CapturedPiece,
  capturedPiece,
} from "@checkpoint-chess/chess-core";
import type { GameMove } from "./store";

/** A change of more moves than this, such as a new game, is shown at once. */
const MAX_SHOWN_STEPS = 6;

/** What the board shows while it catches up with the game, move by move. */
export type ShownGame = {
  /** The moves on the board so far. */
  moves: GameMove[];
  /** The game's moves, which the board is moving towards. */
  target: GameMove[];
  /** The piece that comes back because its capture was just undone. */
  returningPiece: CapturedPiece | null;
};

/** How many moves have to be undone and played to reach the target. */
export function stepsLeft({ moves, target }: ShownGame) {
  return moves.length + target.length - 2 * sharedLength(moves, target);
}

/** Undoes or plays one move towards the target. */
export function showNextStep(shown: ShownGame): ShownGame {
  const { moves, target } = shown;
  const steps = stepsLeft(shown);
  if (steps === 0 || steps > MAX_SHOWN_STEPS) {
    return { moves: target, target, returningPiece: null };
  }

  const lastMove = moves.at(-1);
  if (lastMove && moves.length > sharedLength(moves, target)) {
    return {
      moves: moves.slice(0, -1),
      target,
      returningPiece: capturedPiece(lastMove),
    };
  }
  return {
    moves: target.slice(0, moves.length + 1),
    target,
    returningPiece: null,
  };
}

function sharedLength(moves: GameMove[], target: GameMove[]) {
  // Undo and redo keep the same move objects, so comparing them is enough.
  const firstDifference = moves.findIndex((move, i) => move !== target[i]);
  return firstDifference === -1 ? moves.length : firstDifference;
}

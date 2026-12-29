import { PIECE_MOVE_MS } from "./constants";

/** Going one step through a game. */
export type StepAction = "undoMove" | "redoMove";

/**
 * Takes a step and returns how many moves it changed, or 0 if there is nothing
 * left. It has to read the game when it runs, because a hold keeps calling it.
 */
export type TakeStep = (
  action: StepAction,
  options: { isHeld: boolean },
) => number;

/** Longer than a normal press, so that a press stays a single step. */
const HOLD_DELAY_MS = 400;

export type Hold = {
  stop: () => void;
  /** Whether it was held long enough for the step to repeat. */
  hasRepeated: () => boolean;
};

/**
 * Repeats a step after a short wait, for as long as a key or button is held.
 * It ends by itself when there is nothing left.
 */
export function repeatWhileHeld(action: StepAction, takeStep: TakeStep): Hold {
  let timer = setTimeout(repeat, HOLD_DELAY_MS);
  let hasRepeated = false;

  function repeat() {
    const moveCount = takeStep(action, { isHeld: true });
    if (moveCount === 0) return;
    hasRepeated = true;
    // A step can be two moves, and the board shows them one after the other.
    timer = setTimeout(repeat, moveCount * PIECE_MOVE_MS);
  }

  return {
    stop: () => clearTimeout(timer),
    hasRepeated: () => hasRepeated,
  };
}

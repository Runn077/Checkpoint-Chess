import { isAiTurn } from "@checkpoint-chess/chess-core";
import { PIECE_MOVE_MS } from "./constants";
import { activeAiSide, useGameStore } from "./store";

/** Going one step through the game, as an action of the game store. */
export type StepAction = "undoMove" | "redoMove";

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
export function repeatWhileHeld(action: StepAction): Hold {
  let timer = setTimeout(repeat, HOLD_DELAY_MS);
  let hasRepeated = false;

  function repeat() {
    if (action === "undoMove" && wouldPauseAi()) return;
    const result = useGameStore.getState()[action]();
    if (!result.ok) return;
    hasRepeated = true;
    // A step can be two moves, and the board shows them one after the other.
    timer = setTimeout(repeat, result.value.length * PIECE_MOVE_MS);
  }

  return {
    stop: () => clearTimeout(timer),
    hasRepeated: () => hasRepeated,
  };
}

/**
 * Whether an undo would go back past the person's first turn, which pauses the
 * AI. That takes a press of its own, so holding never does it by accident.
 */
function wouldPauseAi() {
  const game = useGameStore.getState();
  const activeSide = activeAiSide(game);
  return game.moves.every(({ fenBefore }) => isAiTurn(fenBefore, activeSide));
}

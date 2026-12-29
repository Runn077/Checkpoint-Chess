import { isAiTurn } from "@checkpoint-chess/chess-core";
import type { TakeStep } from "./hold-step";
import { activeAiSide, useGameStore } from "./store";

/** Undoes or redoes in the current game. */
export const stepGame: TakeStep = (action, { isHeld }) => {
  if (isHeld && action === "undoMove" && wouldPauseAi()) return 0;
  const result = useGameStore.getState()[action]();
  return result.ok ? result.value.length : 0;
};

/**
 * Whether an undo would go back past the person's first turn, which pauses the
 * AI. That takes a press of its own, so holding never does it by accident.
 */
function wouldPauseAi() {
  const game = useGameStore.getState();
  const activeSide = activeAiSide(game);
  return game.moves.every(({ fenBefore }) => isAiTurn(fenBefore, activeSide));
}

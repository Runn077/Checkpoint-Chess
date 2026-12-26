import type { BoardState } from "@checkpoint-chess/ai";
import { useGameStore } from "./store";

/** The current game in the form the AI receives it. */
export function getBoardState(): BoardState {
  const { fen, moves, aiSide, isAiPaused } = useGameStore.getState();
  return {
    fen,
    moves: moves.map(({ san, isAiMove }) => ({ san, isAiMove })),
    aiSide,
    isAiPaused,
  };
}

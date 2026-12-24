import type { BoardState } from "@chess-chat/ai";
import { useGameStore } from "./store";

/** The current game in the form the AI receives it. */
export function getBoardState(): BoardState {
  const { fen, moves } = useGameStore.getState();
  return { fen, moves: moves.map(({ san }) => san) };
}

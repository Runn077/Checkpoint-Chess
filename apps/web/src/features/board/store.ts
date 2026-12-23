import {
  applyMove,
  type Move,
  type Result,
  STARTING_FEN,
} from "@chess-chat/chess-core";
import { create } from "zustand";

type GameStore = {
  /** The current position. */
  fen: string;
  /** The squares of the most recent move, or null before the first one. */
  lastMove: Pick<Move, "from" | "to"> | null;
  /** Plays a move for the side to move. An illegal move changes nothing. */
  playMove: (move: Move) => Result<string>;
};

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  lastMove: null,
  playMove: (move) => {
    const result = applyMove(get().fen, move);
    if (result.ok) {
      set({
        fen: result.value,
        lastMove: { from: move.from, to: move.to },
      });
    }
    return result;
  },
}));

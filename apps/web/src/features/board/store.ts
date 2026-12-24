import {
  applyMove,
  type Move,
  type PlayedMove,
  type Result,
  STARTING_FEN,
} from "@chess-chat/chess-core";
import { create } from "zustand";

type GameStore = {
  /** The current position. */
  fen: string;
  /** The moves that led to it, oldest first. */
  moves: PlayedMove[];
  /**
   * Plays a move for the side to move, given as squares or in standard
   * notation. An illegal move changes nothing.
   */
  playMove: (move: Move | string) => Result<PlayedMove>;
  /** Takes back the last move, whichever side played it. */
  undoMove: () => Result<PlayedMove>;
  /** Clears the game and returns to the starting position. */
  resetBoard: () => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  moves: [],
  playMove: (move) => {
    const { fen, moves } = get();
    const result = applyMove(fen, move);
    if (result.ok) {
      set({ fen: result.value.fenAfter, moves: [...moves, result.value] });
    }
    return result;
  },
  undoMove: () => {
    const { moves } = get();
    const lastMove = moves.at(-1);
    if (!lastMove) return { ok: false, error: "There is no move to undo." };

    set({ fen: lastMove.fenBefore, moves: moves.slice(0, -1) });
    return { ok: true, value: lastMove };
  },
  resetBoard: () => set({ fen: STARTING_FEN, moves: [] }),
}));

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
  /** The moves taken back since the last new move, next one to redo first. */
  undoneMoves: PlayedMove[];
  /**
   * Plays a move for the side to move, given as squares or in standard
   * notation. An illegal move changes nothing.
   */
  playMove: (move: Move | string) => Result<PlayedMove>;
  /** Takes back the last move, whichever side played it. */
  undoMove: () => Result<PlayedMove>;
  /** Plays the move that was taken back last. */
  redoMove: () => Result<PlayedMove>;
  /** Clears the game and returns to the starting position. */
  resetBoard: () => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  moves: [],
  undoneMoves: [],
  playMove: (move) => {
    const { fen, moves } = get();
    const result = applyMove(fen, move);
    if (result.ok) {
      set({
        fen: result.value.fenAfter,
        moves: [...moves, result.value],
        undoneMoves: [],
      });
    }
    return result;
  },
  undoMove: () => {
    const { moves, undoneMoves } = get();
    const lastMove = moves.at(-1);
    if (!lastMove) return { ok: false, error: "There is no move to undo." };

    set({
      fen: lastMove.fenBefore,
      moves: moves.slice(0, -1),
      undoneMoves: [lastMove, ...undoneMoves],
    });
    return { ok: true, value: lastMove };
  },
  redoMove: () => {
    const { moves, undoneMoves } = get();
    const [nextMove, ...laterMoves] = undoneMoves;
    if (!nextMove) return { ok: false, error: "There is no move to redo." };

    set({
      fen: nextMove.fenAfter,
      moves: [...moves, nextMove],
      undoneMoves: laterMoves,
    });
    return { ok: true, value: nextMove };
  },
  resetBoard: () => set({ fen: STARTING_FEN, moves: [], undoneMoves: [] }),
}));

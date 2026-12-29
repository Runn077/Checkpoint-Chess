import { createStore } from "zustand";
import type { TakeStep } from "@/features/board";
import { type FullGame, redoTurn, undoTurn } from "./full-game";

type FullGameStore = {
  /** Null until the person starts one. */
  game: FullGame | null;
  /** Whether Stockfish couldn't choose a move in this position. */
  hasFailed: boolean;
  setGame: (game: FullGame | null) => void;
  setHasFailed: (hasFailed: boolean) => void;
  takeStep: TakeStep;
};

/**
 * Holds one variation's game. It is a store and not useState, because holding
 * undo needs the newest game each time it repeats.
 */
export function createFullGameStore() {
  return createStore<FullGameStore>((set, get) => ({
    game: null,
    hasFailed: false,
    // Any other position is a new chance for Stockfish.
    setGame: (game) => set({ game, hasFailed: false }),
    setHasFailed: (hasFailed) => set({ hasFailed }),
    takeStep: (action) => {
      const { game, setGame } = get();
      if (!game) return 0;
      const next = action === "undoMove" ? undoTurn(game) : redoTurn(game);
      if (next !== game) setGame(next);
      return Math.abs(next.played.length - game.played.length);
    },
  }));
}

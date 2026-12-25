import { create } from "zustand";
import type { GameMove } from "@/features/board";

type BestMoveStore = {
  /**
   * The game's moves when the person asked for the best one. The board store
   * makes a new list on every change, so the answer hides after any change.
   */
  askedAfter: GameMove[] | null;
};

/** Whether the person wants to see the best move. */
export const useBestMoveStore = create<BestMoveStore>(() => ({
  askedAfter: null,
}));

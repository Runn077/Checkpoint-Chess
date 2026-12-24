import { create } from "zustand";
import type { GameMove } from "@/features/board";

type AutoPlayStore = {
  /** Whether the current move takes longer than usual. */
  isSlow: boolean;
  /** The position where Stockfish failed. Any other position is a new chance. */
  failedFen: string | null;
  /**
   * The game's moves when the person asked for the next one. The board store
   * makes a new list on every change, so the request ends with any change.
   */
  requestedAfter: GameMove[] | null;
};

/** What Stockfish was asked to play, and how it is going. */
export const useAutoPlayStore = create<AutoPlayStore>(() => ({
  isSlow: false,
  failedFen: null,
  requestedAfter: null,
}));

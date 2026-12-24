import { create } from "zustand";

type AutoPlayStore = {
  /** Whether the current move takes longer than usual. */
  isSlow: boolean;
  /** The position where Stockfish failed. Any other position is a new chance. */
  failedFen: string | null;
};

/** How the AI's automatic moves are going. */
export const useAutoPlayStore = create<AutoPlayStore>(() => ({
  isSlow: false,
  failedFen: null,
}));

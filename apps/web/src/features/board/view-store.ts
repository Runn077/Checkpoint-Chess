import { create } from "zustand";

type BoardViewStore = {
  /** Whether Black is at the bottom. */
  isFlipped: boolean;
  flipBoard: () => void;
  /** Puts this side at the bottom. */
  showFrom: (side: "white" | "black") => void;
};

/** How the board is shown. The game itself lives in the game store. */
export const useBoardViewStore = create<BoardViewStore>((set) => ({
  isFlipped: false,
  flipBoard: () => set(({ isFlipped }) => ({ isFlipped: !isFlipped })),
  showFrom: (side) => set({ isFlipped: side === "black" }),
}));

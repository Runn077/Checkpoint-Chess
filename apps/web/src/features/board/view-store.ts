import { create } from "zustand";

type BoardViewStore = {
  /** Whether Black is at the bottom. */
  isFlipped: boolean;
  flipBoard: () => void;
};

/** How the board is shown. The game itself lives in the game store. */
export const useBoardViewStore = create<BoardViewStore>((set) => ({
  isFlipped: false,
  flipBoard: () => set(({ isFlipped }) => ({ isFlipped: !isFlipped })),
}));

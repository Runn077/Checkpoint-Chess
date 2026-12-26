import type { OpeningBook } from "@checkpoint-chess/chess-core";
import { create } from "zustand";

type PracticeStore = {
  /** The opening being practiced, or null. The game is in the board store. */
  book: OpeningBook | null;
};

export const usePracticeStore = create<PracticeStore>(() => ({ book: null }));

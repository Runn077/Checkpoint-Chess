import type { OpeningIndex, Result } from "@checkpoint-chess/chess-core";
import { create } from "zustand";

type OpeningIndexStore = {
  /** The known openings, or why they didn't load. Null until that is clear. */
  result: Result<OpeningIndex> | null;
};

export const useOpeningIndexStore = create<OpeningIndexStore>(() => ({
  result: null,
}));

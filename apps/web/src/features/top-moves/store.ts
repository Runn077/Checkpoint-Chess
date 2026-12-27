import { create } from "zustand";
import type { EngineLine } from "@/features/engine";

type OtherLinesStore = {
  /**
   * The next best moves after the best one, by position. The best move itself
   * is in the evaluation store.
   */
  linesByFen: ReadonlyMap<string, EngineLine[]>;
  /** The positions where Stockfish failed. They wait for a new try. */
  failedFens: ReadonlySet<string>;
  addLines: (fen: string, lines: EngineLine[]) => void;
  addFailure: (fen: string) => void;
  retryFailed: () => void;
};

/** The good moves that Stockfish found besides the best ones. */
export const useOtherLinesStore = create<OtherLinesStore>((set) => ({
  linesByFen: new Map(),
  failedFens: new Set(),
  addLines: (fen, lines) =>
    set(({ linesByFen }) => ({
      linesByFen: new Map(linesByFen).set(fen, lines),
    })),
  addFailure: (fen) =>
    set(({ failedFens }) => ({ failedFens: new Set(failedFens).add(fen) })),
  retryFailed: () => set({ failedFens: new Set() }),
}));

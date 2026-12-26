import type { PositionAnalysis } from "@checkpoint-chess/chess-core";
import { create } from "zustand";

type EvaluationStore = {
  /**
   * What Stockfish found, by position. It stays true when the game moves on, so
   * undo, redo and new games reuse it.
   */
  analyses: ReadonlyMap<string, PositionAnalysis>;
  /** The positions Stockfish couldn't analyze. They wait for a new try. */
  failedFens: ReadonlySet<string>;
  addAnalysis: (fen: string, analysis: PositionAnalysis) => void;
  addFailure: (fen: string) => void;
  retryFailed: () => void;
};

/** What Stockfish thinks of the positions so far. */
export const useEvaluationStore = create<EvaluationStore>((set) => ({
  analyses: new Map(),
  failedFens: new Set(),
  addAnalysis: (fen, analysis) =>
    set(({ analyses }) => ({
      analyses: new Map(analyses).set(fen, analysis),
    })),
  addFailure: (fen) =>
    set(({ failedFens }) => ({ failedFens: new Set(failedFens).add(fen) })),
  retryFailed: () => set({ failedFens: new Set() }),
}));

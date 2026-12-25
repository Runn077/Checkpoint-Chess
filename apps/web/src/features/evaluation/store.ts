import type { Evaluation } from "@chess-chat/chess-core";
import { create } from "zustand";

type EvaluationStore = {
  /** The newest score, which can be a moment behind the game. Null before it. */
  evaluation: Evaluation | null;
  /** The position Stockfish couldn't score. Any other is a new chance. */
  failedFen: string | null;
};

/** What Stockfish thinks of the current game. */
export const useEvaluationStore = create<EvaluationStore>(() => ({
  evaluation: null,
  failedFen: null,
}));

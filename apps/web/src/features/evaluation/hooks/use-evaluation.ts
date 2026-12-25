import { type Evaluation, finalEvaluation } from "@chess-chat/chess-core";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "../store";

/** Who is ahead right now. Null until the first score is ready. */
export function useEvaluation(): Evaluation | null {
  const fen = useGameStore((state) => state.fen);
  const evaluation = useEvaluationStore((state) => state.evaluation);
  // The rules decide a finished game, so Stockfish isn't asked about it.
  return finalEvaluation(fen) ?? evaluation;
}

import { type AnalysisWithLine, evaluatePosition } from "@/features/engine";
import { useEvaluationStore } from "./store";

/**
 * What Stockfish finds in a position, from an earlier search if there was one.
 * Everyone who asks shares the answer. Null if it failed or was stopped.
 */
export async function analyzePosition(
  fen: string,
  abortSignal: AbortSignal,
): Promise<AnalysisWithLine | null> {
  const { analyses, addAnalysis, addFailure } = useEvaluationStore.getState();
  const known = analyses.get(fen);
  if (known) return known;

  const result = await evaluatePosition(fen, abortSignal);
  if (result.ok) {
    // Worth keeping even if the board has moved on, for the move ratings.
    addAnalysis(fen, result.value);
    return result.value;
  }
  if (!abortSignal.aborted) {
    console.error(result.error);
    addFailure(fen);
  }
  return null;
}

import { type Evaluation, finalEvaluation } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "../store";

/**
 * Who is ahead right now. While Stockfish is busy, it is the newest score from
 * earlier in the game. Null if there is none, or if Stockfish failed.
 */
export function useEvaluation(): Evaluation | null {
  const fen = useGameStore((state) => state.fen);
  const moves = useGameStore((state) => state.moves);
  const { analyses, failedFens } = useEvaluationStore();

  // The rules decide a finished game, so Stockfish isn't asked about it.
  const result = finalEvaluation(fen);
  if (result) return result;
  if (failedFens.has(fen)) return null;

  const fens = [...moves.map(({ fenBefore }) => fenBefore), fen];
  const newestFen = fens.findLast((known) => analyses.has(known));
  return newestFen ? (analyses.get(newestFen)?.evaluation ?? null) : null;
}

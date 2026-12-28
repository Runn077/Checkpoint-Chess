import {
  type Evaluation,
  finalEvaluation,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { useEvaluationStore } from "../store";

/**
 * Who is ahead after some moves from the start of the game. While Stockfish is busy, it is the newest score from
 * earlier in the game. Null if there is none, or if Stockfish failed.
 */
export function useEvaluation(moves: PlayedMove[]): Evaluation | null {
  const fen = moves.at(-1)?.fenAfter ?? STARTING_FEN;
  const { analyses, failedFens } = useEvaluationStore();

  // The rules decide a finished game, so Stockfish isn't asked about it.
  const result = finalEvaluation(fen);
  if (result) return result;
  if (failedFens.has(fen)) return null;

  const fens = [...moves.map(({ fenBefore }) => fenBefore), fen];
  const newestFen = fens.findLast((known) => analyses.has(known));
  return newestFen ? (analyses.get(newestFen)?.evaluation ?? null) : null;
}

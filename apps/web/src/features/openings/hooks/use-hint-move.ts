import type { KnownMove } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { mistakeShare } from "../met-mistakes";
import { bestReply } from "../mistake-notes";
import { useMetMistakes } from "./use-met-mistakes";
import { usePractice } from "./use-practice";

/**
 * The move to play next in practice: the best reply to a common mistake, or the
 * opening's next move. Null where neither is known.
 */
export function useHintMove(): KnownMove | null {
  const practice = usePractice();
  const lastMove = useGameStore((state) => state.moves.at(-1));
  const metMistakes = useMetMistakes();
  const analyses = useEvaluationStore((state) => state.analyses);
  if (!practice) return null;

  if (lastMove && mistakeShare(metMistakes, lastMove) !== null) {
    return bestReply(lastMove, analyses);
  }
  const { progress } = practice;
  return progress.status === "following"
    ? (progress.knownMoves[0] ?? null)
    : null;
}

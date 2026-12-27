import {
  type Evaluation,
  noBetterThan,
  type PlayedMove,
  playMoves,
} from "@checkpoint-chess/chess-core";
import type { AnalysisWithLine, EngineLine } from "@/features/engine";

/** Enough to see the idea. Further moves are mostly guesses. */
const MAX_FOLLOW_UPS = 6;

export type TopMove = {
  evaluation: Evaluation;
  move: PlayedMove;
  /** What would likely follow if both sides play well. */
  followUps: PlayedMove[];
};

/**
 * The best moves in a position, best one first. The first is the one that the
 * best move arrow, the evaluation bar and the move ratings go by, so the list
 * always agrees with them.
 */
export function readTopMoves(
  fen: string,
  best: AnalysisWithLine,
  others: EngineLine[],
): TopMove[] {
  const lines = [
    { evaluation: best.evaluation, moves: best.line },
    ...others.map(({ evaluation, moves }) => ({
      evaluation: noBetterThan(fen, best.evaluation, evaluation),
      moves,
    })),
  ];
  return lines.flatMap(({ evaluation, moves }) => {
    const [move, ...followUps] = playMoves(
      fen,
      moves.slice(0, 1 + MAX_FOLLOW_UPS),
    );
    return move ? [{ evaluation, move, followUps }] : [];
  });
}

import {
  type Evaluation,
  finalEvaluation,
  isOpeningMove,
  type OpeningIndex,
  type PlayedMove,
  type PositionAnalysis,
  type Result,
  rateMove,
} from "@checkpoint-chess/chess-core";
import type { RatingState } from "./rating-looks";

/** What is known so far about the positions around a move. */
export type MoveFindings = {
  before: PositionAnalysis | undefined;
  after: Evaluation | undefined;
  /** Whether Stockfish couldn't analyze one of them. */
  hasFailed: boolean;
  /** The known openings, or why they didn't load. Null until that is clear. */
  openings: Result<OpeningIndex> | null;
};

/** Rates a move from what Stockfish found before and after it. */
export function readMoveRating(
  move: PlayedMove,
  { before, after, hasFailed, openings }: MoveFindings,
): RatingState {
  if (hasFailed) return "unrated";
  if (!before) {
    // A move after a draw has nothing to compare it with.
    return finalEvaluation(move.fenBefore) ? "unrated" : "analyzing";
  }
  const evaluationAfter = after ?? finalEvaluation(move.fenAfter);
  if (!evaluationAfter || !openings) return "analyzing";
  return rateMove({
    move,
    before,
    after: evaluationAfter,
    // Without the openings list, the other ratings still work.
    isOpeningMove: openings.ok && isOpeningMove(openings.value, move),
  });
}

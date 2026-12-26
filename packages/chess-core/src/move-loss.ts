import { Chess, WHITE } from "chess.js";
import { applyMove, type PlayedMove } from "./apply-move";
import {
  type Evaluation,
  type PositionAnalysis,
  whiteShare,
} from "./evaluation";

export type AnalyzedMove = {
  move: PlayedMove;
  /** What the engine found before the move. */
  before: PositionAnalysis;
  /** Who is ahead after it. */
  after: Evaluation;
};

/**
 * The part of the chance to win, from 0 to 1, that a move gave away for the side
 * that made it. Below 0 if the engine likes the position better afterwards.
 */
export function moveLoss({ move, before, after }: AnalyzedMove): number {
  // Two searches never agree exactly, but the best move gives nothing away.
  if (isBestMove(move, before.bestMove)) return 0;
  const lossForWhite = whiteShare(before.evaluation) - whiteShare(after);
  return isWhiteMove(move) ? lossForWhite : -lossForWhite;
}

/** Also true for the only legal move, and for every checkmate. */
export function isBestMove(move: PlayedMove, bestMove: string): boolean {
  if (new Chess(move.fenAfter).isCheckmate()) return true;
  const best = applyMove(move.fenBefore, bestMove);
  return best.ok && best.value.fenAfter === move.fenAfter;
}

export function isWhiteMove({ fenBefore }: PlayedMove): boolean {
  return new Chess(fenBefore).turn() === WHITE;
}

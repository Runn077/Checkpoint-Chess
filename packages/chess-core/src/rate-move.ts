import { Chess, WHITE } from "chess.js";
import { applyMove, type PlayedMove } from "./apply-move";
import {
  type Evaluation,
  type PositionAnalysis,
  whiteShare,
} from "./evaluation";

export type MoveRating =
  "best" | "good" | "inaccuracy" | "mistake" | "blunder" | "textbook";

/**
 * How much of the chance to win, from 0 to 1, a move gives away before it gets
 * each rating. Going by chances instead of pawns keeps a slip in a decided game
 * small. The steps are the ones Lichess uses, which counts from -1 to 1:
 * https://github.com/lichess-org/lila/blob/master/modules/tree/src/main/Advice.scala
 */
const LOWEST_LOSS = { inaccuracy: 0.05, mistake: 0.1, blunder: 0.15 };

type MoveFacts = {
  /** The part of the chance to win that the move gave away, from 0 to 1. */
  loss: number;
  isBest: boolean;
  isOpeningMove: boolean;
};

type RatingRule = { rating: MoveRating; fits: (facts: MoveFacts) => boolean };

/**
 * The first rule that fits decides. Serious errors come before textbook, because
 * the openings list also has traps, such as the Fool's Mate.
 */
const RATING_RULES: RatingRule[] = [
  { rating: "blunder", fits: ({ loss }) => loss >= LOWEST_LOSS.blunder },
  { rating: "mistake", fits: ({ loss }) => loss >= LOWEST_LOSS.mistake },
  { rating: "textbook", fits: ({ isOpeningMove }) => isOpeningMove },
  { rating: "inaccuracy", fits: ({ loss }) => loss >= LOWEST_LOSS.inaccuracy },
  { rating: "best", fits: ({ isBest }) => isBest },
];

type MoveToRate = {
  move: PlayedMove;
  /** What the engine found before the move. */
  before: PositionAnalysis;
  /** Who is ahead after it. */
  after: Evaluation;
  isOpeningMove: boolean;
};

/** Rates a move by how much it worsened the position for the side that made it. */
export function rateMove({
  move,
  before,
  after,
  isOpeningMove,
}: MoveToRate): MoveRating {
  const isBest = isBestMove(move, before.bestMove);
  const facts = {
    isBest,
    isOpeningMove,
    // Two searches never agree exactly, but the best move gives nothing away.
    loss: isBest ? 0 : lossFrom(move, before.evaluation, after),
  };
  return RATING_RULES.find(({ fits }) => fits(facts))?.rating ?? "good";
}

/** Also true for the only legal move, and for every checkmate. */
function isBestMove(move: PlayedMove, bestMove: string): boolean {
  if (new Chess(move.fenAfter).isCheckmate()) return true;
  const best = applyMove(move.fenBefore, bestMove);
  return best.ok && best.value.fenAfter === move.fenAfter;
}

function lossFrom(
  { fenBefore }: PlayedMove,
  before: Evaluation,
  after: Evaluation,
): number {
  const lossForWhite = whiteShare(before) - whiteShare(after);
  return new Chess(fenBefore).turn() === WHITE ? lossForWhite : -lossForWhite;
}

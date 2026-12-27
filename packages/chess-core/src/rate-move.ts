import { type AnalyzedMove, isBestMove, moveLoss } from "./move-loss";

/** Every rating a move can get, in the order people read them. */
export const MOVE_RATINGS = [
  "best",
  "good",
  "textbook",
  "inaccuracy",
  "mistake",
  "blunder",
] as const;

export type MoveRating = (typeof MOVE_RATINGS)[number];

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
 * The first rule that fits decides. Textbook covers the risky gambits people play
 * on purpose. Blunders come before it, because the openings list also has losing
 * moves, such as the one that allows the Fool's Mate.
 */
const RATING_RULES: RatingRule[] = [
  { rating: "blunder", fits: ({ loss }) => loss >= LOWEST_LOSS.blunder },
  { rating: "textbook", fits: ({ isOpeningMove }) => isOpeningMove },
  { rating: "mistake", fits: ({ loss }) => loss >= LOWEST_LOSS.mistake },
  { rating: "inaccuracy", fits: ({ loss }) => loss >= LOWEST_LOSS.inaccuracy },
  { rating: "best", fits: ({ isBest }) => isBest },
];

type MoveToRate = AnalyzedMove & { isOpeningMove: boolean };

/** Rates a move by how much it worsened the position for the side that made it. */
export function rateMove({
  isOpeningMove,
  ...analyzedMove
}: MoveToRate): MoveRating {
  const { move, before } = analyzedMove;
  const facts = {
    loss: moveLoss(analyzedMove),
    isBest: isBestMove(move, before.bestMove),
    isOpeningMove,
  };
  return RATING_RULES.find(({ fits }) => fits(facts))?.rating ?? "good";
}

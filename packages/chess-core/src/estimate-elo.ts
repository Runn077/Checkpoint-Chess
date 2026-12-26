import { whiteShare } from "./evaluation";
import { type AnalyzedMove, isWhiteMove, moveLoss } from "./move-loss";

/** On Lichess's rating scale. Null for a side with too few telling moves. */
export type EloEstimate = { white: number | null; black: number | null };

/**
 * Moves in a decided game say little about a player, so only moves made with a
 * chance to win between these two count.
 */
const OPEN_GAME = { min: 0.1, max: 0.9 };

/** With fewer open moves, a game says next to nothing about a rating. */
const FEWEST_OPEN_MOVES = 10;

/**
 * Fitted to about 85,000 rated blitz, rapid and classical games, with a fifth
 * held back to check it, from the Lichess database of November 2026:
 * https://database.lichess.org. The rating falls with the chance to win that an
 * average open move gives away, in percent, and rises with the number of open
 * moves, because strong players keep a game open longer.
 */
const FIT = { base: 1185, perLogLoss: -322, perLogMove: 298 };

/**
 * The app's quick analysis misses some small errors that Lichess's finds. In 305
 * of those games that made estimates this much higher on average.
 */
const QUICK_ANALYSIS_BONUS = 55;

/** Two of three players in those games were within this much of the estimate. */
export const ELO_MARGIN = 350;

/**
 * Roughly which rating plays like each side did, given all moves of a game. One
 * game says little about a player, so it stays close to an average rating.
 */
export function estimateElo(moves: AnalyzedMove[]): EloEstimate {
  const openMoves = moves.filter(isOpenMove);
  return {
    white: sideElo(openMoves.filter(({ move }) => isWhiteMove(move))),
    black: sideElo(openMoves.filter(({ move }) => !isWhiteMove(move))),
  };
}

function isOpenMove({ before }: AnalyzedMove): boolean {
  const chance = whiteShare(before.evaluation);
  return chance >= OPEN_GAME.min && chance <= OPEN_GAME.max;
}

function sideElo(openMoves: AnalyzedMove[]): number | null {
  if (openMoves.length < FEWEST_OPEN_MOVES) return null;
  // A move can't gain anything. The engine only saw more after it.
  const losses = openMoves.map((move) => Math.max(moveLoss(move), 0));
  const totalLoss = losses.reduce((total, loss) => total + loss, 0);
  const averagePercent = (totalLoss / openMoves.length) * 100;
  return (
    FIT.base -
    QUICK_ANALYSIS_BONUS +
    FIT.perLogLoss * Math.log(averagePercent + 1) +
    FIT.perLogMove * Math.log(openMoves.length)
  );
}

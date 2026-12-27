import { whiteShare } from "./evaluation";
import { type AnalyzedMove, isWhiteMove, moveLoss } from "./move-loss";

/** On chess.com's rating scale. Null for a side with too few telling moves. */
export type EloEstimate = { white: number | null; black: number | null };

/**
 * Moves in a decided game say little about a player, so only moves made with a
 * chance to win between these two count.
 */
const OPEN_GAME = { min: 0.1, max: 0.9 };

/** With fewer open moves, a game says next to nothing about a rating. */
const FEWEST_OPEN_MOVES = 10;

/**
 * Fitted to 810 rated blitz and rapid games from chess.com of late 2026, with the
 * app's own quick analysis. Every rating from 100 to 2200 counts equally, because
 * most accounts are beginners and would pull everyone else's estimate down. The
 * rating falls with the chance to win that an average open move gives away, in
 * percent, and rises with the number of open moves, because strong players keep a
 * game open longer.
 */
const FIT = { base: 1180, perLogLoss: -612, perLogMove: 327 };

/** Chess.com's ratings don't go below this. */
const LOWEST_ELO = 100;

/** Two of three players in those games were within this much of the estimate. */
export const ELO_MARGIN = 500;

/**
 * Roughly which rating plays like each side did, given all moves of a game. One
 * game says little about a player, so it stays close to the middle ratings.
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
  const elo =
    FIT.base +
    FIT.perLogLoss * Math.log(averagePercent + 1) +
    FIT.perLogMove * Math.log(openMoves.length);
  return Math.max(elo, LOWEST_ELO);
}

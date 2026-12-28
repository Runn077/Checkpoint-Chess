import {
  applyMove,
  finalEvaluation,
  type MoveRating,
  moveLoss,
  type PlayedMove,
  type PositionAnalysis,
  rateMove,
} from "@checkpoint-chess/chess-core";
import type { RatingRange } from "@checkpoint-chess/lichess/move-stats";
import { analyzePosition } from "@/features/evaluation";
import { findMoveStats, MIN_RELIABLE_GAMES } from "@/features/move-stats";

/** The part of the players, from 0 to 1, that makes a move popular. */
const MIN_POPULAR_SHARE = 0.05;

/**
 * The part of the chance to win, from 0 to 1, that a common mistake gives away.
 * A little less than the Mistake rating needs, because Stockfish's short search
 * undervalues some known traps, such as the Fried Liver Attack.
 */
const MIN_MISTAKE_LOSS = 0.08;

export type PopularReply = {
  move: PlayedMove;
  /** The part of the players that chose it here, from 0 to 1. */
  share: number;
  /** Null if Stockfish couldn't check the move. */
  rating: MoveRating | null;
  isMistake: boolean;
};

/**
 * The moves that many people play in a position, most played first, and whether
 * Stockfish finds them bad. It counts the players that the Elo filter allows,
 * unless it gets other ratings. Null if Lichess doesn't answer or Stockfish
 * can't analyze the position.
 */
export async function findPopularReplies(
  fen: string,
  abortSignal: AbortSignal,
  ratings?: RatingRange,
): Promise<PopularReply[] | null> {
  // First, because the evaluation bar has usually analyzed the position by then.
  const stats = await findMoveStats(fen, abortSignal, ratings);
  if (!stats) return null;
  if (stats.gameCount < MIN_RELIABLE_GAMES) return [];
  const before = await analyzePosition(fen, abortSignal);
  if (!before) return null;

  const replies: PopularReply[] = [];
  for (const { san, gameCount } of stats.moves) {
    const share = gameCount / stats.gameCount;
    const move = applyMove(fen, san);
    if (share < MIN_POPULAR_SHARE || !move.ok) continue;
    const verdict = await judgeMove(move.value, before, abortSignal);
    if (abortSignal.aborted) return null;
    replies.push({ move: move.value, share, ...verdict });
  }
  return replies.sort((a, b) => b.share - a.share);
}

async function judgeMove(
  move: PlayedMove,
  before: PositionAnalysis,
  abortSignal: AbortSignal,
): Promise<Pick<PopularReply, "rating" | "isMistake">> {
  const after =
    finalEvaluation(move.fenAfter) ??
    (await analyzePosition(move.fenAfter, abortSignal))?.evaluation;
  // A move that couldn't be checked isn't called a mistake.
  if (!after) return { rating: null, isMistake: false };
  return {
    rating: rateMove({ move, before, after, isOpeningMove: false }),
    isMistake: moveLoss({ move, before, after }) >= MIN_MISTAKE_LOSS,
  };
}

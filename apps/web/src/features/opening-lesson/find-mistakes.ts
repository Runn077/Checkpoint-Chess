import {
  type MoveRating,
  type PlayedMove,
  winChance,
} from "@checkpoint-chess/chess-core";
import { findPopularReplies } from "@/features/common-mistakes";
import { analyzePosition } from "@/features/evaluation";
import { ALL_RATINGS, findMoveStats } from "@/features/move-stats";
import type { LineProblem } from "./choose-main-move";
import type { MainLine } from "./find-main-line";
import { isTurnOf, type Side } from "./sides";

/** A place in the main line where the opponent can go wrong. */
export type OpponentTurn = {
  /** From the start of the game. */
  movesBefore: PlayedMove[];
  fen: string;
};

/** A bad move that many people play in the variation. */
export type CommonMistake = {
  movesBefore: PlayedMove[];
  move: PlayedMove;
  rating: MoveRating;
  /** The part of the players that make it here, from 0 to 1. */
  share: number;
  /** The person's chance to win before the mistake, from 0 to 1. */
  chanceBefore: number;
};

type FoundMistakes =
  { ok: true; value: CommonMistake[] } | { ok: false; problem: LineProblem };

/** The opponent's turns from where the variation starts, as far as it is known. */
export function opponentTurns(
  { moves, wayLength }: MainLine,
  side: Side,
): OpponentTurn[] {
  return moves.flatMap(({ fenBefore }, index) =>
    index >= wayLength && !isTurnOf(side, index)
      ? [{ movesBefore: moves.slice(0, index), fen: fenBefore }]
      : [],
  );
}

/** The common mistakes in one position, most played first. */
export async function findMistakes(
  { movesBefore, fen }: OpponentTurn,
  side: Side,
  signal: AbortSignal,
): Promise<FoundMistakes> {
  // Both answers are kept, so asking here only tells who didn't answer.
  const stats = await findMoveStats(fen, signal, ALL_RATINGS);
  if (!stats) return { ok: false, problem: "noStats" };
  const before = await analyzePosition(fen, signal);
  if (!before) return { ok: false, problem: "noEngine" };
  const replies = await findPopularReplies(fen, signal, ALL_RATINGS);
  if (!replies) return { ok: false, problem: "noEngine" };

  const chanceBefore = winChance(before.evaluation, side);
  const mistakes: CommonMistake[] = [];
  for (const { move, rating, share, isMistake } of replies) {
    if (rating === null) return { ok: false, problem: "noEngine" };
    if (!isMistake) continue;
    mistakes.push({ movesBefore, move, rating, share, chanceBefore });
  }
  return { ok: true, value: mistakes };
}

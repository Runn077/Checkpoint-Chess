import {
  applyMove,
  type Evaluation,
  type Move,
  type PlayedMove,
  type PositionAnalysis,
  winChance,
} from "@checkpoint-chess/chess-core";
import type { CommonMistake } from "./find-mistakes";
import type { Verdict } from "./judge-move";
import {
  countFound,
  LESSON_START,
  type LessonProgress,
  playNext,
  rejectMove,
} from "./lesson-progress";
import { isTurnOf, type Side } from "./sides";

/** How many good moves in a row it takes to punish a mistake. */
const MOVES_TO_PUNISH = 3;

/** A forced checkmate is played to the end if it takes no more moves than this. */
const MAX_MOVES_TO_MATE = 8;

/** How far a person is in punishing a mistake. */
export type Punishment = LessonProgress & {
  mistake: CommonMistake;
  /** The person's move while Stockfish looks at it, or null. */
  checking: { move: PlayedMove; before: PositionAnalysis } | null;
  /** The person's chance to win at the end, from 0 to 1. Null until then. */
  finalChance: number | null;
};

/** Sets up the position in which the opponent makes the mistake. */
export function startPunishment(mistake: CommonMistake): Punishment {
  return {
    ...LESSON_START,
    played: mistake.movesBefore,
    mistake,
    checking: null,
    finalChance: null,
  };
}

/** The opponent's next move: the mistake, and then Stockfish's best defense. */
export function opponentMove(
  punishment: Punishment,
  analysis: PositionAnalysis | null,
  side: Side,
): PlayedMove | null {
  const { played, mistake, checking, finalChance } = punishment;
  if (checking || finalChance !== null || isTurnOf(side, played.length)) {
    return null;
  }
  if (played.length === mistake.movesBefore.length) return mistake.move;
  return bestMoveAfter(played, analysis);
}

/** The move to point out, or null if it isn't the person's turn or not known. */
export function moveToPunish(
  { played, checking, finalChance }: Punishment,
  analysis: PositionAnalysis | null,
  side: Side,
): PlayedMove | null {
  return checking || finalChance !== null || !isTurnOf(side, played.length)
    ? null
    : bestMoveAfter(played, analysis);
}

/** Puts the person's move on the board until Stockfish has looked at it. */
export function checkMove(
  punishment: Punishment,
  before: PositionAnalysis,
  move: Move,
): Punishment {
  const fen = punishment.played.at(-1)?.fenAfter;
  const tried = fen === undefined ? null : applyMove(fen, move);
  // Dropping a piece where it can't go is a slip, not an answer.
  if (!tried?.ok) return punishment;
  return {
    ...punishment,
    checking: { move: tried.value, before },
    triedLabel: null,
  };
}

/** Keeps the checked move if it is good. Otherwise takes it back. */
export function settleMove(
  punishment: Punishment,
  { isSound, after }: Verdict,
  side: Side,
): Punishment {
  const { checking } = punishment;
  if (!checking) return punishment;
  const settled = { ...punishment, checking: null };
  if (!isSound) return rejectMove(settled, checking.move);
  const next = playNext(settled, checking.move);
  return isPunished(next, after, side)
    ? { ...next, finalChance: winChance(after, side) }
    : next;
}

/** How many moves the person found since the mistake. */
export function countPunishingMoves(punishment: Punishment, side: Side) {
  return countFound(punishment, side, punishment.mistake.movesBefore.length);
}

function isPunished(
  punishment: Punishment,
  after: Evaluation,
  side: Side,
): boolean {
  if (after.kind === "over") return true;
  const { moveCount } = countPunishingMoves(punishment, side);
  const isMating =
    after.kind === "mate" &&
    after.winner === side &&
    moveCount + after.moves <= MAX_MOVES_TO_MATE;
  return moveCount >= MOVES_TO_PUNISH && !isMating;
}

function bestMoveAfter(
  played: PlayedMove[],
  analysis: PositionAnalysis | null,
): PlayedMove | null {
  const fen = played.at(-1)?.fenAfter;
  if (fen === undefined || !analysis) return null;
  const best = applyMove(fen, analysis.bestMove);
  return best.ok ? best.value : null;
}

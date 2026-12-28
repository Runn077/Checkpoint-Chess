import {
  applyMove,
  type Move,
  type PlayedMove,
} from "@checkpoint-chess/chess-core";
import { isTurnOf, type Side } from "./sides";

/** How far a person is in a line. */
export type LessonProgress = {
  /** The line's moves on the board. A new list only when it changes. */
  played: PlayedMove[];
  /** The other move the person just tried, such as "3. Bb5", or null. */
  triedLabel: string | null;
  /** Whether the next move is pointed out. */
  isHintShown: boolean;
  /** The moves, by their place in the line, that took a hint or another try. */
  helpedMoves: ReadonlySet<number>;
};

export const LESSON_START: LessonProgress = {
  played: [],
  triedLabel: null,
  isHintShown: false,
  helpedMoves: new Set(),
};

/** Puts the line's next move on the board. */
export function playNext<Progress extends LessonProgress>(
  progress: Progress,
  next: PlayedMove,
): Progress {
  return {
    ...progress,
    played: [...progress.played, next],
    triedLabel: null,
    isHintShown: false,
  };
}

/** Plays the person's move if it is the line's next one. Otherwise notes it. */
export function tryMove(
  progress: LessonProgress,
  next: PlayedMove,
  move: Move,
): LessonProgress {
  if (move.from === next.from && move.to === next.to) {
    return playNext(progress, next);
  }
  const tried = applyMove(next.fenBefore, move);
  // Dropping a piece where it can't go is a slip, not an answer.
  if (!tried.ok) return progress;
  return rejectMove(progress, tried.value);
}

/** Notes a move that doesn't count, so the person can try another one. */
export function rejectMove<Progress extends LessonProgress>(
  progress: Progress,
  { label }: PlayedMove,
): Progress {
  return { ...withHelp(progress), triedLabel: label };
}

export function toggleHint<Progress extends LessonProgress>(
  progress: Progress,
): Progress {
  return progress.isHintShown
    ? { ...progress, isHintShown: false }
    : { ...withHelp(progress), isHintShown: true };
}

function withHelp<Progress extends LessonProgress>(
  progress: Progress,
): Progress {
  const { helpedMoves, played } = progress;
  return { ...progress, helpedMoves: new Set(helpedMoves).add(played.length) };
}

/**
 * How many moves the person made, and how many without any help. The first ones
 * don't count if they were already on the board.
 */
export function countFound(
  { played, helpedMoves }: LessonProgress,
  side: Side,
  givenCount = 0,
): { moveCount: number; foundCount: number } {
  const moveCount = played.filter(
    (_, index) => index >= givenCount && isTurnOf(side, index),
  ).length;
  return { moveCount, foundCount: moveCount - helpedMoves.size };
}

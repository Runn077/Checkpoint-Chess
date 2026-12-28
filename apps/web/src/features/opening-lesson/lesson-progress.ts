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
export function playNext(
  progress: LessonProgress,
  next: PlayedMove,
): LessonProgress {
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
  return { ...withHelp(progress), triedLabel: tried.value.label };
}

export function toggleHint(progress: LessonProgress): LessonProgress {
  return progress.isHintShown
    ? { ...progress, isHintShown: false }
    : { ...withHelp(progress), isHintShown: true };
}

function withHelp(progress: LessonProgress): LessonProgress {
  const { helpedMoves, played } = progress;
  return { ...progress, helpedMoves: new Set(helpedMoves).add(played.length) };
}

/** How many moves the person made, and how many without any help. */
export function countFound(
  { played, helpedMoves }: LessonProgress,
  side: Side,
): { moveCount: number; foundCount: number } {
  const moveCount = played.filter((_, index) => isTurnOf(side, index)).length;
  return { moveCount, foundCount: moveCount - helpedMoves.size };
}

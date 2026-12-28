import type { Move, PlayedMove } from "@checkpoint-chess/chess-core";
import { useEffect, useState } from "react";
import {
  LESSON_START,
  playNext,
  toggleHint,
  tryMove,
} from "../lesson-progress";
import { isTurnOf, type Side } from "../sides";

/** Long enough to see the person's move land before the answer comes. */
const ANSWER_DELAY_MS = 500;

/** Goes through a line: the person plays one side, and the other one answers. */
export function useLesson(line: PlayedMove[], side: Side) {
  const [progress, setProgress] = useState(LESSON_START);
  const { played } = progress;
  const next = line[played.length];
  const isPersonsTurn = isTurnOf(side, played.length);
  const answer = isPersonsTurn ? undefined : next;

  useEffect(() => {
    if (!answer) return;
    const timeout = setTimeout(
      () => setProgress((current) => playNext(current, answer)),
      ANSWER_DELAY_MS,
    );
    return () => clearTimeout(timeout);
  }, [answer]);

  /** Returns whether it was the line's move. */
  function playMove(move: Move): boolean {
    if (!next || !isPersonsTurn) return false;
    const after = tryMove(progress, next, move);
    setProgress(after);
    return after.played !== played;
  }

  return {
    progress,
    /** The move to find, or null if it isn't the person's turn. */
    moveToFind: isPersonsTurn ? (next ?? null) : null,
    playMove,
    toggleHint: () => setProgress(toggleHint),
    startOver: () => setProgress(LESSON_START),
  };
}

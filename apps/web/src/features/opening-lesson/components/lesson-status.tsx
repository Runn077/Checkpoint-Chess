import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { countFound, type LessonProgress } from "../lesson-progress";
import type { Side } from "../sides";

type LessonStatusProps = {
  progress: LessonProgress;
  side: Side;
  /** Null if it isn't the person's turn. */
  moveToFind: PlayedMove | null;
  /** Whether the line's next move isn't known yet. */
  isLookingUp: boolean;
  isFinished: boolean;
};

/** Says what to do next, or how the lesson went. */
export function LessonStatus({
  progress,
  side,
  moveToFind,
  isLookingUp,
  isFinished,
}: LessonStatusProps) {
  if (isFinished) {
    const { moveCount, foundCount } = countFound(progress, side);
    return (
      <div role="status">
        <p className="text-success">You reached the end of the line.</p>
        <p>
          You found {foundCount} of {moveCount} moves on the first try, without
          a hint.
        </p>
      </div>
    );
  }
  if (progress.triedLabel) {
    return (
      <p role="status">
        <span className="font-mono">{progress.triedLabel}</span> isn't the move
        in this line. Try another one.
      </p>
    );
  }
  return (
    <p role="status" className="text-muted-foreground">
      {moveToFind ? "Play the line's next move." : waitingWords(isLookingUp)}
    </p>
  );
}

function waitingWords(isLookingUp: boolean): string {
  return isLookingUp ? "Looking up the main line" : "Your opponent moves";
}

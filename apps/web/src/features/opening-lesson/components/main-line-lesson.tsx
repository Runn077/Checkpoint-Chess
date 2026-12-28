import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { MoveBoard } from "@/features/board";
import { lineWords } from "@/features/opening-catalog";
import { useLesson } from "../hooks/use-lesson";
import { useMainLine } from "../hooks/use-main-line";
import type { Side } from "../sides";
import { LessonActions } from "./lesson-actions";
import { LessonStatus } from "./lesson-status";
import { LineError } from "./line-error";

type MainLineLessonProps = {
  openingName: string;
  variation: OpeningGroup;
  /** The side the person plays. */
  side: Side;
};

/** A board of its own for playing a variation's main line. */
export function MainLineLesson({
  openingName,
  variation,
  side,
}: MainLineLessonProps) {
  const { line, retry } = useMainLine(variation, side);
  const { progress, moveToFind, playMove, toggleHint, startOver } = useLesson(
    line.moves,
    side,
  );
  const { played, isHintShown } = progress;
  const isAtEnd = played.length === line.moves.length;
  const isLookingUp = isAtEnd && line.status === "searching";
  const isFinished = isAtEnd && !isLookingUp;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_--spacing(72)]">
      {/* Shrinks if the window is short, so the text below stays close. */}
      <div className="aspect-square max-h-[75dvh] w-full">
        <MoveBoard
          moves={played}
          side={side}
          canMove={moveToFind !== null}
          onMove={playMove}
          arrows={moveToFind && isHintShown ? [moveToFind] : []}
        />
      </div>
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-2xl text-heading">
            {variation.name}
          </h1>
          <p className="text-muted-foreground">
            {openingName}, main line. You play{" "}
            {side === "white" ? "White" : "Black"}.
          </p>
        </div>
        <LessonStatus
          progress={progress}
          side={side}
          moveToFind={moveToFind}
          isLookingUp={isLookingUp}
          isFinished={isFinished}
        />
        <LineError status={line.status} onRetry={retry} />
        <LessonActions
          moveToFind={moveToFind}
          isHintShown={isHintShown}
          isFinished={isFinished}
          canStartOver={played.length > 0}
          onToggleHint={toggleHint}
          onStartOver={startOver}
        />
        {played.length > 0 && (
          <p className="font-mono text-muted-foreground">
            {lineWords(played.map(({ san }) => san))}
          </p>
        )}
      </div>
    </div>
  );
}

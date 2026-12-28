import { type PlayedMove, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { MoveBoard } from "@/features/board";
import {
  EvaluationError,
  LineEvaluationBar,
  usePositionAnalysis,
} from "@/features/evaluation";
import type { MainLine } from "../find-main-line";
import { useLesson } from "../hooks/use-lesson";
import type { Side } from "../sides";
import { AnalysisButton } from "./analysis-button";
import { LessonActions } from "./lesson-actions";
import { LessonFrame } from "./lesson-frame";
import { LessonStatus } from "./lesson-status";
import { LineError } from "./line-error";
import { PlayedLine } from "./played-line";

type MainLineLessonProps = {
  line: MainLine;
  /** The side the person plays. */
  side: Side;
  /** Carries on with the line where a lookup failed. */
  onRetryLine: () => void;
  /** Takes the moves on the board to the analysis board. */
  onAnalyze: (moves: PlayedMove[]) => void;
};

/** A board of its own for playing a variation's main line. */
export function MainLineLesson({
  line,
  side,
  onRetryLine,
  onAnalyze,
}: MainLineLessonProps) {
  const { progress, moveToFind, playMove, toggleHint, startOver } = useLesson(
    line.moves,
    side,
  );
  const { played, isHintShown } = progress;
  const fen = played.at(-1)?.fenAfter ?? STARTING_FEN;
  usePositionAnalysis(fen);
  const isAtEnd = played.length === line.moves.length;
  const isLookingUp = isAtEnd && line.status === "searching";
  const isFinished = isAtEnd && !isLookingUp;

  return (
    <LessonFrame
      board={
        <MoveBoard
          moves={played}
          side={side}
          canMove={moveToFind !== null}
          onMove={playMove}
          arrows={moveToFind && isHintShown ? [moveToFind] : []}
          sideBar={<LineEvaluationBar moves={played} side={side} />}
        />
      }
      controls={
        <>
          <LessonActions
            moveToFind={moveToFind}
            isHintShown={isHintShown}
            isFinished={isFinished}
            canStartOver={played.length > 0}
            onToggleHint={toggleHint}
            onStartOver={startOver}
          />
          <AnalysisButton
            disabled={played.length === 0}
            onAnalyze={() => onAnalyze(played)}
          />
        </>
      }
    >
      <LessonStatus
        progress={progress}
        side={side}
        moveToFind={moveToFind}
        isLookingUp={isLookingUp}
        isFinished={isFinished}
      />
      <EvaluationError fen={fen} />
      <LineError status={line.status} onRetry={onRetryLine} />
      <PlayedLine moves={played} />
    </LessonFrame>
  );
}

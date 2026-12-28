import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { MoveBoard } from "@/features/board";
import { LineEvaluationBar, usePositionAnalysis } from "@/features/evaluation";
import { RatingFilter, useMoveStatsStore } from "@/features/move-stats";
import type { MainLine } from "../find-main-line";
import { useMistakes } from "../hooks/use-mistakes";
import { usePunishment } from "../hooks/use-punishment";
import type { Side } from "../sides";
import { AnalysisButton } from "./analysis-button";
import { LessonActions } from "./lesson-actions";
import { LessonFrame } from "./lesson-frame";
import { LineError } from "./line-error";
import { MistakeList } from "./mistake-list";
import { PlayedLine } from "./played-line";
import { PunishmentStatus } from "./punishment-status";

type MistakesLessonProps = {
  line: MainLine;
  /** The side the person plays. */
  side: Side;
  /** Carries on with the line where a lookup failed. */
  onRetryLine: () => void;
  /** Takes the moves on the board to the analysis board. */
  onAnalyze: (moves: PlayedMove[]) => void;
};

/** The variation's common mistakes, and a board for punishing one of them. */
export function MistakesLesson({
  line,
  side,
  onRetryLine,
  onAnalyze,
}: MistakesLessonProps) {
  const ratings = useMoveStatsStore((state) => state.ratingRange);
  const { mistakes, problem, isSearching, retry } = useMistakes(
    line,
    side,
    ratings,
  );
  const lesson = usePunishment(side);
  const { punishment, moveToFind } = lesson;
  const isHintShown = punishment?.isHintShown ?? false;
  const { moves: lineMoves, wayLength } = line;
  const variationMoves = useMemo(
    () => lineMoves.slice(0, wayLength),
    [lineMoves, wayLength],
  );
  const moves = lesson.moves ?? variationMoves;
  // Once there is a mistake, the lesson asks for its positions itself.
  usePositionAnalysis(
    punishment ? null : (variationMoves.at(-1)?.fenAfter ?? null),
  );

  return (
    <LessonFrame
      board={
        <MoveBoard
          moves={moves}
          side={side}
          canMove={moveToFind !== null}
          onMove={lesson.playMove}
          arrows={moveToFind && isHintShown ? [moveToFind] : []}
          sideBar={<LineEvaluationBar moves={moves} side={side} />}
        />
      }
      controls={
        <>
          {punishment && (
            <LessonActions
              moveToFind={moveToFind}
              isHintShown={isHintShown}
              isFinished={punishment.finalChance !== null}
              canStartOver={
                moves.length > punishment.mistake.movesBefore.length
              }
              onToggleHint={lesson.toggleHint}
              onStartOver={() => lesson.start(punishment.mistake)}
            />
          )}
          <AnalysisButton
            disabled={moves.length === 0}
            onAnalyze={() => onAnalyze(moves)}
          />
        </>
      }
    >
      {punishment && (
        <>
          <PunishmentStatus
            punishment={punishment}
            side={side}
            isPersonsTurn={moveToFind !== null}
          />
          {lesson.hasFailed && (
            <LineError status="noEngine" onRetry={lesson.retry} />
          )}
        </>
      )}
      <RatingFilter />
      <MistakeList
        mistakes={mistakes}
        selected={punishment?.mistake ?? null}
        isSearching={isSearching}
        isComplete={!isSearching && !problem && line.status === "complete"}
        onSelect={lesson.start}
      />
      {problem ? (
        <LineError status={problem} onRetry={retry} />
      ) : (
        <LineError status={line.status} onRetry={onRetryLine} />
      )}
      <PlayedLine moves={moves} />
    </LessonFrame>
  );
}

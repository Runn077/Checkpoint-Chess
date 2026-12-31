import type { OpeningGroup, PlayedMove } from "@checkpoint-chess/chess-core";
import { Activity, type ReactNode, useState } from "react";
import type { PlayRole } from "@/features/opening-catalog";
import { useMainLine } from "../hooks/use-main-line";
import type { Side } from "../sides";
import { FullGame } from "./full-game";
import { LessonHeader, type LessonKind } from "./lesson-header";
import { MainLineLesson } from "./main-line-lesson";
import { MistakesLesson } from "./mistakes-lesson";

/** Takes a lesson's moves to the analysis board, seen from a side. */
export type AnalyzeMoves = (moves: PlayedMove[], side: Side) => void;

type LessonProps = {
  openingName: string;
  variation: OpeningGroup;
  role: PlayRole;
  /** The side the person plays. */
  side: Side;
  onAnalyze: AnalyzeMoves;
  /** What goes under the lesson, at the bottom of its panel. */
  footer: ReactNode;
};

/** What there is to practice in a variation. All of it follows the main line. */
export function Lesson({
  openingName,
  variation,
  role,
  side,
  onAnalyze,
  footer,
}: LessonProps) {
  const [kind, setKind] = useState<LessonKind>("mainLine");
  const { line, retry } = useMainLine(variation, side);

  return (
    <div className="flex flex-col lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_--spacing(100)] lg:grid-rows-[auto_minmax(0,1fr)_auto] 2xl:grid-cols-[minmax(0,1fr)_--spacing(120)]">
      <LessonHeader
        openingName={openingName}
        variationName={variation.name}
        role={role}
        side={side}
        kind={kind}
        onKindChange={setKind}
      />
      {kind === "mainLine" && (
        <MainLineLesson
          line={line}
          side={side}
          onRetryLine={retry}
          onAnalyze={(moves) => onAnalyze(moves, side)}
        />
      )}
      {kind === "mistakes" && (
        <MistakesLesson
          line={line}
          side={side}
          onRetryLine={retry}
          onAnalyze={(moves) => onAnalyze(moves, side)}
        />
      )}
      {/* Hidden instead of removed, so a look at a lesson doesn't end the game. */}
      <Activity mode={kind === "fullGame" ? "visible" : "hidden"}>
        <FullGame
          line={line}
          variation={variation}
          side={side}
          onAnalyze={onAnalyze}
        />
      </Activity>
      <footer className="border-border px-4 pb-4 lg:col-start-2 lg:border-l">
        {footer}
      </footer>
    </div>
  );
}

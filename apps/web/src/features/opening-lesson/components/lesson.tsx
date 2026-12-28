import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { useState } from "react";
import { useMainLine } from "../hooks/use-main-line";
import type { Side } from "../sides";
import { LessonHeader, type LessonKind } from "./lesson-header";
import { MainLineLesson } from "./main-line-lesson";
import { MistakesLesson } from "./mistakes-lesson";

type LessonProps = {
  openingName: string;
  variation: OpeningGroup;
  /** The side the person plays. */
  side: Side;
};

/** What there is to practice in a variation. All of it follows the main line. */
export function Lesson({ openingName, variation, side }: LessonProps) {
  const [kind, setKind] = useState<LessonKind>("mainLine");
  const { line, retry } = useMainLine(variation, side);
  const ChosenLesson = kind === "mainLine" ? MainLineLesson : MistakesLesson;

  return (
    <div className="flex flex-col lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_--spacing(100)] lg:grid-rows-[auto_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1fr)_--spacing(120)]">
      <LessonHeader
        openingName={openingName}
        variationName={variation.name}
        side={side}
        kind={kind}
        onKindChange={setKind}
      />
      <ChosenLesson line={line} side={side} onRetryLine={retry} />
    </div>
  );
}

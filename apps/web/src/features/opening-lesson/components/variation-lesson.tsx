// Next.js: this file runs in the browser because it shows what the loader finds.
"use client";

import {
  groupVariations,
  type OpeningGroup,
  openingSlug,
} from "@checkpoint-chess/chess-core";
import { type ReactNode, useMemo } from "react";
import {
  OpeningLoader,
  sideToPlay,
  usePlayRole,
} from "@/features/opening-catalog";
import { type AnalyzeMoves, Lesson } from "./lesson";
import { LessonMessage } from "./lesson-message";

type VariationLessonProps = {
  /** The opening's name in the address, such as "italian-game". */
  openingSlug: string;
  /** The variation's name in the address, such as "evans-gambit". */
  variationSlug: string;
  onAnalyze: AnalyzeMoves;
  /** What goes under the lesson, at the bottom of its panel. */
  footer: ReactNode;
};

/** The page for learning one variation. */
export function VariationLesson(props: VariationLessonProps) {
  return (
    <OpeningLoader
      slug={props.openingSlug}
      renderMessage={(message) => <LessonMessage>{message}</LessonMessage>}
    >
      {(opening) => (
        <FoundVariation
          opening={opening}
          slug={props.variationSlug}
          onAnalyze={props.onAnalyze}
          footer={props.footer}
        />
      )}
    </OpeningLoader>
  );
}

type FoundVariationProps = {
  opening: OpeningGroup;
  slug: string;
  onAnalyze: AnalyzeMoves;
  footer: ReactNode;
};

function FoundVariation({
  opening,
  slug,
  onAnalyze,
  footer,
}: FoundVariationProps) {
  const role = usePlayRole();
  // The same one each time, because a new one starts the lookups again.
  const variation = useMemo(
    () =>
      groupVariations(opening).find(({ name }) => openingSlug(name) === slug),
    [opening, slug],
  );
  if (!variation) {
    return (
      <LessonMessage>
        <p>There is no variation here. Look for its opening first.</p>
      </LessonMessage>
    );
  }
  return (
    <Lesson
      openingName={opening.name}
      variation={variation}
      role={role}
      side={sideToPlay(opening.moves, role)}
      onAnalyze={onAnalyze}
      footer={footer}
    />
  );
}

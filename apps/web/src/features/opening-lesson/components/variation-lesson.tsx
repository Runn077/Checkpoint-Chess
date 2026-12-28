// Next.js: this file runs in the browser because it shows what the loader finds.
"use client";

import {
  groupVariations,
  type OpeningGroup,
  openingSlug,
} from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { choosingSide, OpeningLoader } from "@/features/opening-catalog";
import { Lesson } from "./lesson";
import { LessonMessage } from "./lesson-message";

type VariationLessonProps = {
  /** The opening's name in the address, such as "italian-game". */
  openingSlug: string;
  /** The variation's name in the address, such as "evans-gambit". */
  variationSlug: string;
};

/** The page for learning one variation. */
export function VariationLesson(props: VariationLessonProps) {
  return (
    <OpeningLoader
      slug={props.openingSlug}
      renderMessage={(message) => <LessonMessage>{message}</LessonMessage>}
    >
      {(opening) => (
        <FoundVariation opening={opening} slug={props.variationSlug} />
      )}
    </OpeningLoader>
  );
}

type FoundVariationProps = { opening: OpeningGroup; slug: string };

function FoundVariation({ opening, slug }: FoundVariationProps) {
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
      side={choosingSide(opening.moves)}
    />
  );
}

// Next.js: this file runs in the browser because it shows what the loader finds.
"use client";

import {
  groupVariations,
  type OpeningGroup,
  openingSlug,
} from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import {
  BackLink,
  choosingSide,
  OPENINGS_PATH,
  OpeningLoader,
} from "@/features/opening-catalog";
import { MainLineLesson } from "./main-line-lesson";

type VariationLessonProps = {
  /** The opening's name in the address, such as "italian-game". */
  openingSlug: string;
  /** The variation's name in the address, such as "evans-gambit". */
  variationSlug: string;
};

/** The page for learning one variation. */
export function VariationLesson(props: VariationLessonProps) {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href={`${OPENINGS_PATH}/${props.openingSlug}`}>
        All variations
      </BackLink>
      <OpeningLoader slug={props.openingSlug}>
        {(opening) => (
          <FoundVariation opening={opening} slug={props.variationSlug} />
        )}
      </OpeningLoader>
    </div>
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
    return <p>There is no variation here. Look for it in all variations.</p>;
  }
  return (
    <MainLineLesson
      openingName={opening.name}
      variation={variation}
      side={choosingSide(opening.moves)}
    />
  );
}

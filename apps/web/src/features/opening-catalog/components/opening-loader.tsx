// Next.js: this file runs in the browser because it loads the openings.
"use client";

import { type OpeningGroup, openingSlug } from "@checkpoint-chess/chess-core";
import type { ReactNode } from "react";
import { OpeningsError } from "@/features/openings";
import { useOpenings } from "../hooks/use-openings";

type OpeningLoaderProps = {
  /** The opening's name in the address, such as "italian-game". */
  slug: string;
  children: (opening: OpeningGroup) => ReactNode;
};

/** Finds the opening of an address, and says so while it can't show it. */
export function OpeningLoader({ slug, children }: OpeningLoaderProps) {
  const { openings, retry } = useOpenings();
  if (!openings) {
    return (
      <p role="status" className="text-muted-foreground text-sm">
        Loading openings
      </p>
    );
  }
  if (!openings.ok) return <OpeningsError onRetry={retry} />;

  const opening = openings.value.find(({ name }) => openingSlug(name) === slug);
  return opening ? (
    children(opening)
  ) : (
    <p>There is no opening here. Look for it in all openings.</p>
  );
}

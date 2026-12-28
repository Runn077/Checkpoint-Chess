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
  /** Places what it says instead of the opening. */
  renderMessage?: (message: ReactNode) => ReactNode;
};

/** Finds the opening of an address, and says so while it can't show it. */
export function OpeningLoader({
  slug,
  children,
  renderMessage = (message) => message,
}: OpeningLoaderProps) {
  const { openings, retry } = useOpenings();
  if (!openings) {
    return renderMessage(
      <p role="status" className="text-muted-foreground text-sm">
        Loading openings
      </p>,
    );
  }
  if (!openings.ok) return renderMessage(<OpeningsError onRetry={retry} />);

  const opening = openings.value.find(({ name }) => openingSlug(name) === slug);
  return opening
    ? children(opening)
    : renderMessage(
        <p>There is no opening here. Look for it in all openings.</p>,
      );
}

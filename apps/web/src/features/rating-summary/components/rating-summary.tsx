// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useGameLines } from "@/features/board";
import { useRatingSummaryStore } from "../store";
import { RatingCounts } from "./rating-counts";

/** How many moves got each rating, for each side. Without any moves it shows nothing. */
export function RatingSummary() {
  const { isOpen, toggle } = useRatingSummaryStore();
  const { gameMoves } = useGameLines();
  if (gameMoves.length === 0) return null;
  const Chevron = isOpen ? ChevronDown : ChevronRight;

  return (
    <section aria-label="Move ratings">
      <h2 className="-mx-2 flex text-heading">
        <Button
          variant="ghost"
          size="compact"
          aria-expanded={isOpen}
          onClick={toggle}
          className="flex-1 justify-start gap-2"
        >
          <Chevron className="size-4" />
          Move ratings
        </Button>
      </h2>
      {isOpen && <RatingCounts moves={gameMoves} />}
    </section>
  );
}

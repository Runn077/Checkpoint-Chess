// Next.js: this file runs in the browser because it follows the game.
"use client";

import {
  AccuracySummary,
  SideHeader,
  useAnalyzedGame,
} from "@/features/accuracy";
import { EloSummary } from "@/features/elo-estimate";
import { RatingSummary } from "@/features/rating-summary";

/** How well each side played, or how to get there before the first move. */
export function GameSummary() {
  const game = useAnalyzedGame();
  if (!game) {
    return (
      <p className="p-4 text-muted-foreground">
        Play a move on the board or import a game to see how well each side
        played.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-4 text-sm">
      <SideHeader />
      <AccuracySummary />
      <EloSummary />
      <RatingSummary />
    </div>
  );
}

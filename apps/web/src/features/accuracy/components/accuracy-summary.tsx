// Next.js: this file runs in the browser because it follows the game.
"use client";

import { gameAccuracy } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { useAnalyzedGame } from "../hooks/use-analyzed-game";
import { SideScores } from "./side-scores";

const DESCRIPTION =
  "How close each side's moves came to Stockfish's, from 0 to 100%";

/** Says why the numbers don't cover the whole game. */
const STATUS_WORDS = {
  complete: null,
  analyzing: "Analyzing",
  failed: "Some moves missing",
};

/** Each side's accuracy on one line. Without any moves it shows nothing. */
export function AccuracySummary() {
  const game = useAnalyzedGame();
  const accuracy = useMemo(() => game && gameAccuracy(game.moves), [game]);
  if (!game || !accuracy) return null;

  return (
    <SideScores
      title="Accuracy"
      description={DESCRIPTION}
      white={formatPercent(accuracy.white)}
      black={formatPercent(accuracy.black)}
      isFinal={game.status === "complete"}
      note={STATUS_WORDS[game.status]}
    />
  );
}

function formatPercent(value: number | null): string | null {
  return value === null ? null : `${Math.round(value)}%`;
}

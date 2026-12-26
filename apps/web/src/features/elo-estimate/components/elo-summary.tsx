// Next.js: this file runs in the browser because it follows the game.
"use client";

import { ELO_MARGIN, estimateElo } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { SideScores, useAnalyzedGame } from "@/features/accuracy";

const DESCRIPTION =
  "A rough guess at each side's Lichess rating from this game alone. About two in three players are within the margin.";

/** Finer steps would look more exact than the estimate is. */
const ELO_STEP = 50;

/** Each side's approximate Elo on one line. Without any moves it shows nothing. */
export function EloSummary() {
  const game = useAnalyzedGame();
  const elo = useMemo(() => game && estimateElo(game.moves), [game]);
  if (!game || !elo) return null;
  const isFinal = game.status === "complete";
  const hasEstimate = elo.white !== null || elo.black !== null;

  return (
    <SideScores
      title="Elo"
      description={DESCRIPTION}
      white={formatElo(elo.white)}
      black={formatElo(elo.black)}
      isFinal={isFinal}
      note={isFinal && !hasEstimate ? "Too few close moves to tell" : null}
    />
  );
}

function formatElo(elo: number | null): string | null {
  if (elo === null) return null;
  return `${Math.round(elo / ELO_STEP) * ELO_STEP} ± ${ELO_MARGIN}`;
}

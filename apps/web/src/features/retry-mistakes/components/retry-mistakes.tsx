// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { SideRow } from "@/features/accuracy";
import { useGameLines, useSideNames } from "@/features/board";
import { useMoveRatings } from "@/features/ratings";
import { findMistakes, type Side } from "../find-mistakes";
import { startRetry } from "../retry";

const DESCRIPTION =
  "Go back to each mistake and blunder, and find a better move";

/**
 * Starts retrying either side's mistakes, once the whole game is rated. Without
 * any moves it shows nothing.
 */
export function RetryMistakes() {
  const { gameMoves } = useGameLines();
  const ratings = useMoveRatings(gameMoves);
  const names = useSideNames();
  if (gameMoves.length === 0) return null;
  const isRated = !ratings.includes("analyzing");

  function renderButton(side: Side) {
    return (
      <RetryButton
        name={names[side]}
        mistakeCount={isRated ? findMistakes(ratings, side).length : null}
        onStart={() => startRetry(side, findMistakes(ratings, side))}
      />
    );
  }

  return (
    <section aria-label="Mistakes" title={DESCRIPTION}>
      <SideRow heading={<h2 className="font-medium">Mistakes</h2>}>
        {renderButton("white")}
        {renderButton("black")}
      </SideRow>
    </section>
  );
}

type RetryButtonProps = {
  name: string;
  /** Null until every move is rated. */
  mistakeCount: number | null;
  onStart: () => void;
};

function RetryButton({ name, mistakeCount, onStart }: RetryButtonProps) {
  // Always a button, so the row keeps its height while the count changes.
  return (
    <Button
      variant="secondary"
      size="compact"
      disabled={!mistakeCount}
      aria-label={`Retry mistakes of ${name}: ${mistakeCount ?? "analyzing"}`}
      onClick={onStart}
      className="justify-self-start tabular-nums"
    >
      {mistakeCount === 0 ? "None" : `Retry ${mistakeCount ?? "–"}`}
    </Button>
  );
}

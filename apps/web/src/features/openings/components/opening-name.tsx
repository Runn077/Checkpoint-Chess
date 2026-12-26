// Next.js: this file runs in the browser because it follows the game.
"use client";

import { nameOpening } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { useLoadOpeningIndex } from "../hooks/use-load-opening-index";
import { useOpeningIndexStore } from "../opening-index-store";
import { usePracticeStore } from "../store";
import { OpeningsError } from "./openings-error";

/**
 * Names the opening of the current game. It shows nothing before the first move
 * or during practice, where the panel already names the opening.
 */
export function OpeningName() {
  useLoadOpeningIndex();
  const result = useOpeningIndexStore((state) => state.result);
  const moves = useGameStore((state) => state.moves);
  const isPracticing = usePracticeStore((state) => state.book !== null);
  if (isPracticing || moves.length === 0) return null;

  if (result && !result.ok) {
    return <OpeningsError />;
  }

  const name = result
    ? nameOpening(result.value.names, moves)
    : "Loading openings";
  return (
    <p
      role="status"
      title={name ?? undefined}
      className="line-clamp-1 text-muted-foreground text-sm sm:line-clamp-2"
    >
      {name}
    </p>
  );
}

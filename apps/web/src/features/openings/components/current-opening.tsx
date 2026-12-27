// Next.js: this file runs in the browser because it follows the game.
"use client";

import { nameOpening } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { useOpeningIndexStore } from "../opening-index-store";

/**
 * The full name of the current opening, as a title for what is below it. It
 * shows nothing until the openings are loaded. OpeningName loads them.
 */
export function CurrentOpening() {
  const result = useOpeningIndexStore((state) => state.result);
  const moves = useGameStore((state) => state.moves);
  if (!result?.ok) return null;

  const name =
    moves.length === 0
      ? "Starting position"
      : (nameOpening(result.value.names, moves) ?? "No named opening");
  return <p className="shrink-0 px-4 py-3 font-medium text-sm">{name}</p>;
}

// Next.js: this file runs in the browser because it follows a game. It says so
// itself because board-screen.tsx, on the server, also imports this feature.
"use client";

import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useEffect, useState } from "react";
import { PIECE_MOVE_MS } from "../constants";
import { type ShownGame, showNextStep, stepsLeft } from "../shown-game";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * A game as the board shows it. Undo and redo can change two moves at once, and
 * this shows them one after the other. The game itself never waits for it. Pass
 * a new list only when the moves change.
 */
export function useShownGame(target: PlayedMove[]) {
  const isInstant = useReducedMotion();
  const [shown, setShown] = useState<ShownGame>({
    moves: target,
    target,
    returningPiece: null,
  });

  // Takes the first step while rendering, not in an effect, so that a piece
  // that was just dropped doesn't jump back first.
  if (shown.target !== target) {
    setShown(showNextStep({ ...shown, target }));
  }

  useEffect(() => {
    const steps = stepsLeft(shown);
    if (steps === 0) return;
    // Only the last step waits, so quick presses don't leave the board behind.
    const delay = steps === 1 ? PIECE_MOVE_MS : 0;
    const timeout = setTimeout(() => setShown(showNextStep), delay);
    return () => clearTimeout(timeout);
  }, [shown]);

  return isInstant ? { moves: target, returningPiece: null } : shown;
}

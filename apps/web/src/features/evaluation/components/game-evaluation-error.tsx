// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useGameStore } from "@/features/board";
import { EvaluationError } from "./evaluation-error";

/** Shows when Stockfish couldn't score the game's position. Otherwise nothing. */
export function GameEvaluationError() {
  return <EvaluationError fen={useGameStore((state) => state.fen)} />;
}

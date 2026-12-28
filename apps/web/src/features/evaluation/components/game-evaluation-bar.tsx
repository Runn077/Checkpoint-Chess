// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useBoardViewStore, useGameStore } from "@/features/board";
import { useAnalyzeGame } from "../hooks/use-analyze-game";
import { LineEvaluationBar } from "./line-evaluation-bar";

/** The evaluation bar of the current game. It also has Stockfish score it. */
export function GameEvaluationBar() {
  useAnalyzeGame();
  const moves = useGameStore((state) => state.moves);
  const isFlipped = useBoardViewStore((state) => state.isFlipped);
  return (
    <LineEvaluationBar moves={moves} side={isFlipped ? "black" : "white"} />
  );
}

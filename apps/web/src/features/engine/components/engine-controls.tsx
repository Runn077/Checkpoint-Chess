// Next.js: this file runs in the browser because its buttons change the game.
"use client";

import { isGameOver } from "@checkpoint-chess/chess-core";
import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Pause, Play, StepForward } from "lucide-react";
import { useGameStore } from "@/features/board";
import { requestNextMove, setIsPaused } from "../auto-play";

/** The buttons that start and stop Stockfish. */
export function EngineControls() {
  const isOver = useGameStore((state) => isGameOver(state.fen));
  const hasAiSide = useGameStore((state) => state.aiSide !== "none");
  const isPaused = useGameStore((state) => state.isAiPaused);

  return (
    <>
      <IconButton
        label="Play next move"
        icon={<StepForward className="size-4" />}
        disabled={isOver}
        onClick={requestNextMove}
      />
      <IconButton
        label={isPaused ? "Unpause AI" : "Pause AI"}
        icon={
          isPaused ? <Play className="size-4" /> : <Pause className="size-4" />
        }
        disabled={!hasAiSide}
        onClick={() => setIsPaused(!isPaused)}
      />
    </>
  );
}

// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { useGameStore } from "@/features/board";
import { requestNextMove, setIsPaused } from "@/features/engine";
import { useHintMove } from "../hooks/use-hint-move";
import { usePracticeStore } from "../store";
import { HintButton } from "./hint-button";

/**
 * What helps during opening practice. While the AI is paused, the person can
 * resume it or step through the opening. Without practice it shows nothing.
 */
export function PracticeActions() {
  const isPracticing = usePracticeStore((state) => state.book !== null);
  const hint = useHintMove();
  const isPaused = useGameStore(
    ({ aiSide, isAiPaused }) => isAiPaused && aiSide !== "none",
  );
  if (!isPracticing) return null;

  return (
    <>
      {isPaused && (
        <>
          <p role="status" className="w-full text-muted-foreground text-sm">
            The AI is paused, so it won't answer your moves.
          </p>
          <Button variant="secondary" onClick={() => setIsPaused(false)}>
            Unpause AI
          </Button>
        </>
      )}
      {hint && <HintButton move={hint} />}
      {hint && isPaused && (
        <Button variant="secondary" onClick={requestNextMove}>
          Play next move
        </Button>
      )}
    </>
  );
}

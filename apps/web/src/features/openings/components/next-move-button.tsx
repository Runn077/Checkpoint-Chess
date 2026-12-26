// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { requestNextMove } from "@/features/engine";
import { usePractice } from "../hooks/use-practice";

/** Plays the opening's next move. Without a known one it shows nothing. */
export function NextMoveButton() {
  const practice = usePractice();
  if (practice?.progress.status !== "following") return null;

  return (
    <Button variant="secondary" onClick={requestNextMove}>
      Play next move
    </Button>
  );
}

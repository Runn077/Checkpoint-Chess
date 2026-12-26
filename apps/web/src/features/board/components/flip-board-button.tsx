// Next.js: this file runs in the browser because its button changes the board.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { useBoardViewStore } from "../view-store";

/** Turns the board around, to see it from the other side. */
export function FlipBoardButton() {
  const flipBoard = useBoardViewStore((state) => state.flipBoard);

  return (
    <Button variant="secondary" onClick={flipBoard}>
      Flip board
    </Button>
  );
}

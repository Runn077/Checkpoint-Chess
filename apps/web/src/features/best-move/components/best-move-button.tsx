// Next.js: this file runs in the browser because it follows the game.
"use client";

import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Lightbulb } from "lucide-react";
import { useBestMove } from "../hooks/use-best-move";
import { hideBestMove, showBestMove } from "../store";

/** Shows or hides the best move. The board draws it as an arrow. */
export function BestMoveButton() {
  const { canShow, isShown, move } = useBestMove();

  return (
    <>
      <IconButton
        label="Show best move"
        icon={<Lightbulb className="size-4" />}
        aria-pressed={isShown}
        disabled={!canShow}
        onClick={isShown ? hideBestMove : showBestMove}
      />
      {/* Says what the arrow shows to people who can't see it. */}
      <span role="status" className="sr-only">
        {isShown && (move ? `Best move: ${move.san}` : "Analyzing")}
      </span>
    </>
  );
}

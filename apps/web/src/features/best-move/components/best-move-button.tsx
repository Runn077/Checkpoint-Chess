// Next.js: this file runs in the browser because it follows the game.
"use client";

import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Lightbulb } from "lucide-react";
import { useBestMove } from "../hooks/use-best-move";
import { hideMove, showBestMove, showOrPlayMove } from "../store";

/** Points out the best move with an arrow on the board, and then plays it. */
export function BestMoveButton() {
  const { canShow, isShown, move } = useBestMove();

  function handleClick() {
    if (move) showOrPlayMove(move, isShown);
    // Stockfish is still looking for it, so there is nothing to play yet.
    else if (isShown) hideMove();
    else showBestMove();
  }

  return (
    <>
      <IconButton
        label={move ? "Play best move" : "Show best move"}
        icon={<Lightbulb className="size-4" />}
        aria-pressed={isShown}
        disabled={!canShow}
        onClick={handleClick}
      />
      {/* Says what the arrow shows to people who can't see it. */}
      <span role="status" className="sr-only">
        {isShown && (move ? `Best move: ${move.san}` : "Analyzing")}
      </span>
    </>
  );
}

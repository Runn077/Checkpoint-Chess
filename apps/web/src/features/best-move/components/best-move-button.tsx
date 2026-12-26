// Next.js: this file runs in the browser because it follows the game.
"use client";

import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Lightbulb } from "lucide-react";
import { useGameStore } from "@/features/board";
import { useBestMove } from "../hooks/use-best-move";
import { useBestMoveStore } from "../store";

/** Shows or hides the best move. The board draws it as an arrow. */
export function BestMoveButton() {
  const { canShow, isShown, move } = useBestMove();

  function toggle() {
    const { moves } = useGameStore.getState();
    useBestMoveStore.setState({ askedAfter: isShown ? null : moves });
  }

  return (
    <>
      <IconButton
        label="Show best move"
        icon={<Lightbulb className="size-4" />}
        aria-pressed={isShown}
        disabled={!canShow}
        onClick={toggle}
      />
      {/* Says what the arrow shows to people who can't see it. */}
      <span role="status" className="sr-only">
        {isShown && (move ? `Best move: ${move.san}` : "Analyzing")}
      </span>
    </>
  );
}

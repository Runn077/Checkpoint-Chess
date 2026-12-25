// Next.js: this file runs in the browser because the board and its buttons
// share the game store.
"use client";

import type { ReactNode } from "react";
import { Board } from "./board";
import { BoardControls } from "./board-controls";

type BoardPanelProps = {
  /** Buttons of other features, shown after undo and redo. */
  extraControls?: ReactNode;
  /** Shown beside the controls, such as the name of the opening. */
  gameInfo?: ReactNode;
  /** Shown under the controls, such as a problem with the AI's move. */
  status?: ReactNode;
};

/** The board with its controls directly below, centered in its parent. */
export function BoardPanel({
  extraControls,
  gameInfo,
  status,
}: BoardPanelProps) {
  return (
    <div className="flex size-full flex-col justify-center gap-4">
      {/* Starts as a full-width square and shrinks if the height is short. */}
      <div className="aspect-square min-h-0 w-full">
        <Board />
      </div>
      <BoardControls gameInfo={gameInfo}>{extraControls}</BoardControls>
      {status}
    </div>
  );
}

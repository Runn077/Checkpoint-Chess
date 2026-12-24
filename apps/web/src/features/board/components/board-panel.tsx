// Next.js: this file runs in the browser because the board and its buttons
// share the game store.
"use client";

import { Board } from "./board";
import { BoardControls } from "./board-controls";

/** The board with its controls directly below, centered in its parent. */
export function BoardPanel() {
  return (
    <div className="flex size-full flex-col justify-center gap-4">
      {/* Starts as a full-width square and shrinks if the height is short. */}
      <div className="aspect-square min-h-0 w-full">
        <Board />
      </div>
      <BoardControls />
    </div>
  );
}

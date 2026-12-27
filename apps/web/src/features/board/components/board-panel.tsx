// Next.js: this file runs in the browser because the board and its buttons
// share the game store.
"use client";

import type { ReactNode } from "react";
import type { BoardArrow } from "../board-theme";
import { Board } from "./board";
import { BoardControls } from "./board-controls";

type BoardPanelProps = {
  /** Shown along the left edge of the board, such as the evaluation. */
  sideBar?: ReactNode;
  /** Moves to point out on the board, such as the best one. */
  arrows?: BoardArrow[];
  /** Runs after a click on the board that selects and plays nothing. */
  onSelectNothing?: () => void;
  /** Buttons of other features, shown after undo and redo. */
  extraControls?: ReactNode;
  /** Shown beside the controls, such as the name of the opening. */
  gameInfo?: ReactNode;
  /** Shown under the controls, such as a problem with the AI's move. */
  status?: ReactNode;
};

/** The board with its controls directly below, centered in its parent. */
export function BoardPanel({
  sideBar,
  arrows,
  onSelectNothing,
  extraControls,
  gameInfo,
  status,
}: BoardPanelProps) {
  return (
    <div className="flex size-full flex-col justify-center gap-4">
      {/* Starts as a full-width square and shrinks if the height is short. */}
      {/* Moved right by half the side bar and its gap, which centers the two
          together and fits the bar in the page's padding. */}
      <div className="relative left-3.5 aspect-square min-h-0 w-full">
        <Board
          sideBar={sideBar}
          arrows={arrows}
          onSelectNothing={onSelectNothing}
        />
      </div>
      <BoardControls gameInfo={gameInfo}>{extraControls}</BoardControls>
      {status}
    </div>
  );
}

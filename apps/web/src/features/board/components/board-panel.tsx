// Next.js: this file runs in the browser because the board and its buttons
// share the game store.
"use client";

import type { ReactNode } from "react";
import type { BoardArrow } from "../board-theme";
import { Board } from "./board";
import { BoardControls } from "./board-controls";
import { BoardStack } from "./board-stack";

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

/** The board of the current game with its controls. */
export function BoardPanel({
  sideBar,
  arrows,
  onSelectNothing,
  extraControls,
  gameInfo,
  status,
}: BoardPanelProps) {
  return (
    <BoardStack
      board={
        <Board
          sideBar={sideBar}
          arrows={arrows}
          onSelectNothing={onSelectNothing}
        />
      }
    >
      <BoardControls gameInfo={gameInfo}>{extraControls}</BoardControls>
      {status}
    </BoardStack>
  );
}

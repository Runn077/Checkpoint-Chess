// Next.js: a server component, such as page.tsx, can't follow the game. So this
// browser component connects the board to the features that draw on it.
"use client";

import type { ComponentProps } from "react";
import { hideMove, useBestMove, useHideOnEscape } from "@/features/best-move";
import { BoardPanel } from "@/features/board";

type GameBoardProps = Omit<
  ComponentProps<typeof BoardPanel>,
  "arrows" | "onSelectNothing"
>;

/** The board with the arrows that other features show on it. */
export function GameBoard(props: GameBoardProps) {
  const { arrow } = useBestMove();
  useHideOnEscape();
  return (
    <BoardPanel
      {...props}
      arrows={arrow ? [arrow] : []}
      onSelectNothing={hideMove}
    />
  );
}

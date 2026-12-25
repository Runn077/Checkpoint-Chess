// Next.js: a server component, such as page.tsx, can't follow the game. So this
// browser component connects the board to the features that draw on it.
"use client";

import type { ComponentProps } from "react";
import { useBestMove } from "@/features/best-move";
import { BoardPanel } from "@/features/board";

type GameBoardProps = Omit<ComponentProps<typeof BoardPanel>, "arrows">;

/** The board with the arrows that other features show on it. */
export function GameBoard(props: GameBoardProps) {
  const { move } = useBestMove();
  return <BoardPanel {...props} arrows={move ? [move] : []} />;
}

// Next.js: this file runs in the browser because it follows the game.
"use client";

import type { ComponentProps } from "react";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { useShownGame } from "../hooks/use-shown-game";
import { useGameStore } from "../store";
import { useBoardViewStore } from "../view-store";
import { MoveBoard } from "./move-board";

type BoardProps = Pick<
  ComponentProps<typeof MoveBoard>,
  "sideBar" | "arrows" | "onSelectNothing"
>;

/** The board with the current game. */
export function Board(props: BoardProps) {
  const moves = useGameStore((state) => state.moves);
  const playMove = useGameStore((state) => state.playMove);
  const isFlipped = useBoardViewStore((state) => state.isFlipped);
  const shown = useShownGame({ isInstant: useReducedMotion() });

  return (
    <MoveBoard
      {...props}
      moves={moves}
      shown={shown}
      side={isFlipped ? "black" : "white"}
      onMove={(move) => playMove(move).ok}
    />
  );
}

// Next.js: this file runs in the browser because pieces are dragged with the
// mouse, touch or keyboard. Next.js still sends its first HTML from the server.
"use client";

import { Chessboard, type PieceDropHandlerArgs } from "react-chessboard";
import { boardTheme } from "../board-theme";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { useGameStore } from "../store";
import { boardPieces } from "./board-pieces";

const PIECE_MOVE_MS = 200;

/** The largest square board that fits its parent. */
export function Board() {
  const fen = useGameStore((state) => state.fen);
  const playMove = useGameStore((state) => state.playMove);
  const isReducedMotion = useReducedMotion();

  // Returning false tells the library to put the piece back.
  function handlePieceDrop({
    sourceSquare,
    targetSquare,
  }: PieceDropHandlerArgs) {
    if (targetSquare === null) {
      return false;
    }
    return playMove({ from: sourceSquare, to: targetSquare }).ok;
  }

  return (
    <section
      aria-label="Chessboard"
      className="@container-size flex size-full items-center justify-center"
    >
      <div className="aspect-square w-[min(100cqw,100cqh)] overflow-hidden rounded-sm">
        <Chessboard
          options={{
            ...boardTheme,
            pieces: boardPieces,
            position: fen,
            onPieceDrop: handlePieceDrop,
            allowDrawingArrows: false,
            animationDurationInMs: PIECE_MOVE_MS,
            showAnimations: !isReducedMotion,
          }}
        />
      </div>
    </section>
  );
}

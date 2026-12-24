// Next.js: this file runs in the browser because pieces are moved with the
// mouse, touch or keyboard. Next.js still sends its first HTML from the server.
"use client";

import { Chessboard, type PieceDropHandlerArgs } from "react-chessboard";
import { boardTheme } from "../board-theme";
import { usePieceSelection } from "../hooks/use-piece-selection";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { squareHighlights } from "../square-highlights";
import { useGameStore } from "../store";
import { useBoardViewStore } from "../view-store";
import { boardPieces } from "./board-pieces";

const PIECE_MOVE_MS = 200;
/** How far the pointer moves before a click becomes a drag. */
const DRAG_START_PX = 4;

/** The largest square board that fits its parent. */
export function Board() {
  const fen = useGameStore((state) => state.fen);
  const playMove = useGameStore((state) => state.playMove);
  const lastMove = useGameStore((state) => state.moves.at(-1));
  const isFlipped = useBoardViewStore((state) => state.isFlipped);
  const { selectedSquare, targets, selectSquare, clickSquare } =
    usePieceSelection();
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
            boardOrientation: isFlipped ? "black" : "white",
            squareStyles: squareHighlights({
              lastMove,
              selectedSquare,
              targets,
            }),
            onSquareClick: ({ square }) => clickSquare(square),
            onPieceDrag: ({ square }) => selectSquare(square),
            onPieceDrop: handlePieceDrop,
            dragActivationDistance: DRAG_START_PX,
            allowDrawingArrows: false,
            animationDurationInMs: PIECE_MOVE_MS,
            showAnimations: !isReducedMotion,
          }}
        />
      </div>
    </section>
  );
}

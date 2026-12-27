// Next.js: this file runs in the browser because pieces are moved with the
// mouse, touch or keyboard. Next.js still sends its first HTML from the server.
"use client";

import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import type { ReactNode } from "react";
import { Chessboard, type PieceDropHandlerArgs } from "react-chessboard";
import { type BoardArrow, boardTheme, themedArrows } from "../board-theme";
import { PIECE_MOVE_MS } from "../constants";
import { usePieceSelection } from "../hooks/use-piece-selection";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { useShownGame } from "../hooks/use-shown-game";
import { squareHighlights } from "../square-highlights";
import { useGameStore } from "../store";
import { useBoardViewStore } from "../view-store";
import { boardPieces } from "./board-pieces";
import { SquareContent } from "./square-content";

/** How far the pointer moves before a click becomes a drag. */
const DRAG_START_PX = 4;

type BoardProps = {
  /** A narrow bar as tall as the board. It takes no room from the board. */
  sideBar?: ReactNode;
  /** Moves to point out, such as the best one. */
  arrows?: BoardArrow[];
  /** Runs after a click that neither selects a piece nor plays a move. */
  onSelectNothing?: () => void;
};

/** The largest square board that fits its parent. */
export function Board({ sideBar, arrows = [], onSelectNothing }: BoardProps) {
  const playMove = useGameStore((state) => state.playMove);
  const isFlipped = useBoardViewStore((state) => state.isFlipped);
  const { selectedSquare, targets, selectSquare, clickSquare } =
    usePieceSelection({ onSelectNothing });
  const isReducedMotion = useReducedMotion();
  const { moves, returningPiece } = useShownGame({
    isInstant: isReducedMotion,
  });
  const lastMove = moves.at(-1);
  const highlights = squareHighlights({ lastMove, selectedSquare, targets });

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
      <div className="relative aspect-square w-[min(100cqw,100cqh)]">
        <div className="absolute inset-y-0 right-full mr-1 w-6">{sideBar}</div>
        <div className="size-full overflow-hidden rounded-sm">
          <Chessboard
            options={{
              ...boardTheme,
              pieces: boardPieces,
              position: lastMove?.fenAfter ?? STARTING_FEN,
              boardOrientation: isFlipped ? "black" : "white",
              squareRenderer: ({ square, piece, children }) => (
                <SquareContent
                  style={highlights[square]}
                  returningPiece={
                    returningPiece?.square === square &&
                    returningPiece.piece !== piece?.pieceType
                      ? returningPiece.piece
                      : null
                  }
                >
                  {children}
                </SquareContent>
              ),
              onSquareClick: ({ square }) => clickSquare(square),
              onPieceDrag: ({ square }) => {
                selectSquare(square);
              },
              onPieceDrop: handlePieceDrop,
              dragActivationDistance: DRAG_START_PX,
              arrows: themedArrows(arrows),
              allowDrawingArrows: false,
              animationDurationInMs: PIECE_MOVE_MS,
              showAnimations: !isReducedMotion,
            }}
          />
        </div>
      </div>
    </section>
  );
}

// Next.js: this file runs in the browser because pieces are moved with the
// mouse, touch or keyboard. Next.js still sends its first HTML from the server.
"use client";

import {
  type Move,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { type ReactNode, useId } from "react";
import { Chessboard, type PieceDropHandlerArgs } from "react-chessboard";
import { type BoardArrow, boardTheme, themedArrows } from "../board-theme";
import { PIECE_MOVE_MS } from "../constants";
import { usePieceSelection } from "../hooks/use-piece-selection";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import type { ShownGame } from "../shown-game";
import { squareHighlights } from "../square-highlights";
import { boardPieces } from "./board-pieces";
import { SquareContent } from "./square-content";

/** How far the pointer moves before a click becomes a drag. */
const DRAG_START_PX = 4;

type MoveBoardProps = {
  /** The moves to the position. Pass a new list only when they change. */
  moves: PlayedMove[];
  /** What to show while the pieces catch up with the moves. */
  shown?: { moves: PlayedMove[] } & Pick<ShownGame, "returningPiece">;
  /** The side at the bottom. */
  side: "white" | "black";
  /** Plays a move, and returns whether it counts. If not, the piece goes back. */
  onMove: (move: Move) => boolean;
  /** Whether pieces can be moved now. */
  canMove?: boolean;
  /** A narrow bar as tall as the board. It takes no room from the board. */
  sideBar?: ReactNode;
  /** Moves to point out, such as the best one. */
  arrows?: BoardArrow[];
  /** Runs after a click that neither selects a piece nor plays a move. */
  onSelectNothing?: () => void;
};

/**
 * The largest square board that fits its parent, for playing moves. It knows
 * nothing about the current game, so a lesson can have a board of its own.
 */
export function MoveBoard({
  moves,
  shown = { moves, returningPiece: null },
  side,
  onMove,
  canMove = true,
  sideBar,
  arrows = [],
  onSelectNothing,
}: MoveBoardProps) {
  const { selectedSquare, targets, selectSquare, clickSquare } =
    usePieceSelection({ moves, canMove, onMove, onSelectNothing });
  const isReducedMotion = useReducedMotion();
  const boardId = useId();
  const { returningPiece } = shown;
  const lastMove = shown.moves.at(-1);
  const highlights = squareHighlights({ lastMove, selectedSquare, targets });

  // Returning false tells the library to put the piece back.
  function handlePieceDrop({
    sourceSquare,
    targetSquare,
  }: PieceDropHandlerArgs) {
    if (targetSquare === null) {
      return false;
    }
    return onMove({ from: sourceSquare, to: targetSquare });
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
              // The library measures its squares by id. The game's hidden board
              // would otherwise be measured instead, and pieces would jump.
              id: boardId,
              pieces: boardPieces,
              position: lastMove?.fenAfter ?? STARTING_FEN,
              boardOrientation: side,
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
              allowDragging: canMove,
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

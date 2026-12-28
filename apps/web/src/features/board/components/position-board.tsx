import { boardSquares } from "@checkpoint-chess/chess-core";
import { boardPieces } from "./board-pieces";

type PositionBoardProps = {
  fen: string;
  /** The side at the bottom. */
  side: "white" | "black";
};

/**
 * A small board to look at, as wide as its parent. It is lighter than the board
 * for playing, so a page can have many. Screen readers skip it, so put words
 * beside it. It uses spans to fit in a button.
 */
export function PositionBoard({ fen, side }: PositionBoardProps) {
  const squares = boardSquares(fen);
  return (
    <span
      aria-hidden="true"
      className="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-sm"
    >
      {(side === "white" ? squares : squares.toReversed()).map(
        ({ square, isLight, piece }) => (
          <span
            key={square}
            className={`aspect-square ${isLight ? "bg-board-light" : "bg-board-dark"}`}
          >
            {piece && boardPieces[piece]?.()}
          </span>
        ),
      )}
    </span>
  );
}

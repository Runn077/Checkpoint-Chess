import { Chess } from "chess.js";
import type { CapturedPiece } from "./captured-piece";

export type BoardSquare = {
  /** Such as "e4". */
  square: string;
  isLight: boolean;
  /** Null for an empty square. */
  piece: CapturedPiece["piece"] | null;
};

/** All 64 squares row by row, as White sees them: from a8 to h1. */
export function boardSquares(fen: string): BoardSquare[] {
  const chess = new Chess(fen);
  const rows = chess.board();
  return rows.flatMap((row, rowIndex) =>
    row.map((piece, columnIndex) => ({
      square: `${"abcdefgh"[columnIndex]}${rows.length - rowIndex}`,
      isLight: (rowIndex + columnIndex) % 2 === 0,
      piece: piece && `${piece.color}${piece.type.toUpperCase()}`,
    })),
  );
}

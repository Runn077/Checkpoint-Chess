import { Chess } from "chess.js";
import type { PlayedMove } from "./apply-move";

export type CapturedPiece = {
  /** Where it stood. In en passant that isn't where the capturing pawn lands. */
  square: string;
  /** Its color and type, such as "wP" for a white pawn. */
  piece: string;
};

/** The piece a move took off the board, or null if it took none. */
export function capturedPiece({
  fenBefore,
  san,
}: Pick<PlayedMove, "fenBefore" | "san">): CapturedPiece | null {
  const chess = new Chess(fenBefore);
  const opponent = chess.turn() === "w" ? "b" : "w";
  const move = chess.move(san);
  if (!move.captured) return null;

  const [toFile] = move.to;
  const [, fromRank] = move.from;
  return {
    square: move.isEnPassant() ? `${toFile}${fromRank}` : move.to,
    piece: `${opponent}${move.captured.toUpperCase()}`,
  };
}

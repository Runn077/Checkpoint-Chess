import Image from "next/image";
import type { PieceRenderObject } from "react-chessboard";
import blackBishop from "../pieces/bB.svg";
import blackKing from "../pieces/bK.svg";
import blackKnight from "../pieces/bN.svg";
import blackPawn from "../pieces/bP.svg";
import blackQueen from "../pieces/bQ.svg";
import blackRook from "../pieces/bR.svg";
import whiteBishop from "../pieces/wB.svg";
import whiteKing from "../pieces/wK.svg";
import whiteKnight from "../pieces/wN.svg";
import whitePawn from "../pieces/wP.svg";
import whiteQueen from "../pieces/wQ.svg";
import whiteRook from "../pieces/wR.svg";

/** The drawings have no size of their own. The square decides it. */
const PIECE_SIZE_PX = 72;

/** RhosGFX pieces, CC0: https://rhosgfx.itch.io/vector-chess-pieces */
export const boardPieces: PieceRenderObject = {
  wK: pieceImage(whiteKing, "White king"),
  wQ: pieceImage(whiteQueen, "White queen"),
  wR: pieceImage(whiteRook, "White rook"),
  wB: pieceImage(whiteBishop, "White bishop"),
  wN: pieceImage(whiteKnight, "White knight"),
  wP: pieceImage(whitePawn, "White pawn"),
  bK: pieceImage(blackKing, "Black king"),
  bQ: pieceImage(blackQueen, "Black queen"),
  bR: pieceImage(blackRook, "Black rook"),
  bB: pieceImage(blackBishop, "Black bishop"),
  bN: pieceImage(blackKnight, "Black knight"),
  bP: pieceImage(blackPawn, "Black pawn"),
};

/** Shows a drawing from the app's own code, so it never has to be downloaded. */
function pieceImage(svg: string, name: string) {
  const src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  return () => (
    <Image
      src={src}
      alt={name}
      width={PIECE_SIZE_PX}
      height={PIECE_SIZE_PX}
      className="size-full"
      loading="eager"
      // Draws the piece at once when it lands, instead of a moment later.
      decoding="sync"
      // The browser's own image dragging would get in the way of moving pieces.
      draggable={false}
    />
  );
}

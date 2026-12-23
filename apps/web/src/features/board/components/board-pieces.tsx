import Image, { type StaticImageData } from "next/image";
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

/** RhosGFX pieces, CC0: https://rhosgfx.itch.io/vector-chess-pieces */
export const boardPieces: PieceRenderObject = {
  wK: () => <PieceImage src={whiteKing} name="White king" />,
  wQ: () => <PieceImage src={whiteQueen} name="White queen" />,
  wR: () => <PieceImage src={whiteRook} name="White rook" />,
  wB: () => <PieceImage src={whiteBishop} name="White bishop" />,
  wN: () => <PieceImage src={whiteKnight} name="White knight" />,
  wP: () => <PieceImage src={whitePawn} name="White pawn" />,
  bK: () => <PieceImage src={blackKing} name="Black king" />,
  bQ: () => <PieceImage src={blackQueen} name="Black queen" />,
  bR: () => <PieceImage src={blackRook} name="Black rook" />,
  bB: () => <PieceImage src={blackBishop} name="Black bishop" />,
  bN: () => <PieceImage src={blackKnight} name="Black knight" />,
  bP: () => <PieceImage src={blackPawn} name="Black pawn" />,
};

type PieceImageProps = { src: StaticImageData; name: string };

function PieceImage({ src, name }: PieceImageProps) {
  return (
    <Image
      src={src}
      alt={name}
      className="size-full"
      loading="eager"
      // The browser's own image dragging would get in the way of moving pieces.
      draggable={false}
    />
  );
}

import type { CapturedPiece } from "@checkpoint-chess/chess-core";
import type { CSSProperties, ReactNode } from "react";
import { boardPieces } from "./board-pieces";

type SquareContentProps = {
  /** The highlight, which is worked out while the app runs. */
  style: CSSProperties | undefined;
  /** The piece that belongs here again after an undo, until the board has it. */
  returningPiece: CapturedPiece["piece"] | null;
  /** The piece on the square. */
  children: ReactNode;
};

/**
 * One square. A returning piece lies under the piece that took it, so it comes
 * into view as that piece moves away.
 */
export function SquareContent({
  style,
  returningPiece,
  children,
}: SquareContentProps) {
  return (
    <div className="grid size-full *:col-start-1 *:row-start-1" style={style}>
      {returningPiece && (
        <div className="size-full">{boardPieces[returningPiece]?.()}</div>
      )}
      <div className="size-full">{children}</div>
    </div>
  );
}

import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { memo, type ReactNode } from "react";
import { PositionBoard } from "@/features/board";
import type { Side } from "../openings";

type OpeningBoardProps = {
  /** The moves to the position, such as "e4 e6 d4". */
  line: string;
  /** The side the player had, at the bottom. */
  side: Side;
};

/**
 * The position an opening usually leads to. A page can have many, and a memo
 * spares them from being drawn again when something else changes.
 */
export const OpeningBoard = memo(function OpeningBoard({
  line,
  side,
}: OpeningBoardProps) {
  const position = playMoves(STARTING_FEN, line.split(" ")).at(-1);
  return (
    <OpeningBoardFrame>
      <PositionBoard fen={position?.fenAfter ?? STARTING_FEN} side={side} />
    </OpeningBoardFrame>
  );
});

/** The board's place. An empty square shows without a board. */
export function OpeningBoardFrame({ children }: { children?: ReactNode }) {
  return (
    <span className="block size-20 shrink-0 rounded-sm bg-muted">
      {children}
    </span>
  );
}

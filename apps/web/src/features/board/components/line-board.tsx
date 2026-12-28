import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { type ComponentProps, memo, type ReactNode } from "react";
import { PositionBoard } from "./position-board";

type LineBoardProps = {
  /** The moves to the position, such as "e4 e6 d4". */
  line: string;
  /** The side at the bottom. */
  side: ComponentProps<typeof PositionBoard>["side"];
};

/**
 * A small board with the position after some moves, to show beside an opening. A
 * page can have many, and a memo spares them from being drawn again when
 * something else changes.
 */
export const LineBoard = memo(function LineBoard({
  line,
  side,
}: LineBoardProps) {
  const position = playMoves(STARTING_FEN, line.split(" ")).at(-1);
  return (
    <LineBoardFrame>
      <PositionBoard fen={position?.fenAfter ?? STARTING_FEN} side={side} />
    </LineBoardFrame>
  );
});

/** The board's place. An empty square shows without a board. */
export function LineBoardFrame({ children }: { children?: ReactNode }) {
  return (
    <span className="block size-20 shrink-0 rounded-sm bg-muted">
      {children}
    </span>
  );
}

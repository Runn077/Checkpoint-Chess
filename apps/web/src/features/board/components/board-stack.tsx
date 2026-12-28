import type { ReactNode } from "react";

type BoardStackProps = {
  board: ReactNode;
  /** What is below the board, the buttons first. */
  children: ReactNode;
};

/**
 * The board with its controls directly below, centered in its parent. The game
 * and the lessons share it, so their boards have the same size.
 */
export function BoardStack({ board, children }: BoardStackProps) {
  return (
    <div className="flex size-full min-h-0 flex-col justify-center gap-4">
      {/* Starts as a full-width square and shrinks if the height is short. */}
      {/* Moved right by half the side bar and its gap, which centers the two
          together and fits the bar in the page's padding. */}
      <div className="relative left-3.5 aspect-square min-h-0 w-full">
        {board}
      </div>
      {children}
    </div>
  );
}

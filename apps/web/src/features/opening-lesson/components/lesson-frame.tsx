import type { ReactNode } from "react";
import { BoardStack } from "@/features/board";

type LessonFrameProps = {
  board: ReactNode;
  /** The buttons under the board. */
  controls: ReactNode;
  /** What the lesson says, and its lists. */
  children: ReactNode;
};

/** Places a lesson in the grid of its page, like the board's own page. */
export function LessonFrame({ board, controls, children }: LessonFrameProps) {
  return (
    <>
      <div className="flex max-h-[60dvh] flex-col p-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-h-none lg:min-h-0">
        <BoardStack board={board}>
          {/* As tall as the controls of the game, so the boards match. */}
          <div className="flex min-h-10 items-center justify-center gap-2">
            {controls}
          </div>
        </BoardStack>
      </div>
      <div className="flex flex-col gap-4 border-border px-4 pb-4 text-sm lg:col-start-2 lg:overflow-y-auto lg:border-l lg:pt-4">
        {children}
      </div>
    </>
  );
}

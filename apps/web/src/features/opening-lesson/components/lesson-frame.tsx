import type { ReactNode } from "react";

type LessonFrameProps = {
  board: ReactNode;
  /** The text and buttons of the lesson. */
  children: ReactNode;
};

/** Places a lesson in the grid of its page, with the text beside the board. */
export function LessonFrame({ board, children }: LessonFrameProps) {
  return (
    <>
      {/* Shrinks if the window is short, so the text below stays close. */}
      <div className="aspect-square max-h-[75dvh] w-full lg:col-start-1 lg:row-span-2 lg:row-start-1">
        {board}
      </div>
      <div className="flex flex-col gap-4 text-sm lg:col-start-2">
        {children}
      </div>
    </>
  );
}

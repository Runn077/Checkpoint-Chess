import type { ReactNode } from "react";
import { stepGame } from "../step-game";
import { useGameStore } from "../store";
import { AiSideLabel } from "./ai-side-label";
import { StepButtons } from "./step-buttons";

type BoardControlsProps = {
  /** More buttons, shown after undo and redo. */
  children?: ReactNode;
  /** About the game, such as its opening. Keep it to two short lines. */
  gameInfo?: ReactNode;
};

/** The buttons under the board, between two pieces of information. */
export function BoardControls({ children, gameInfo }: BoardControlsProps) {
  const canUndo = useGameStore((state) => state.moves.length > 0);
  const canRedo = useGameStore((state) => state.undoneMoves.length > 0);

  return (
    // Equal outer columns keep the buttons in place when the text changes. On
    // phones the text shares the line above them. The minimum height fits two
    // lines of text. Both keep the board from moving.
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 sm:min-h-10 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className="sm:justify-self-end">
        <AiSideLabel />
      </div>
      <div className="order-last col-span-full flex justify-self-center sm:order-none sm:col-span-1 sm:gap-2">
        <StepButtons canUndo={canUndo} canRedo={canRedo} takeStep={stepGame} />
        {children}
      </div>
      <div className="flex items-center gap-2 justify-self-end sm:justify-self-start">
        {gameInfo}
      </div>
    </div>
  );
}

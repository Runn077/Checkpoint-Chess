import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Redo2, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import { useShortcuts } from "../hooks/use-shortcuts";
import { useGameStore } from "../store";
import { AiSideLabel } from "./ai-side-label";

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
  const undoMove = useGameStore((state) => state.undoMove);
  const redoMove = useGameStore((state) => state.redoMove);
  useShortcuts();

  return (
    // Equal outer columns keep the buttons in place when the text changes. On
    // phones the text shares the line above them. The minimum height fits two
    // lines of text. Both keep the board from moving.
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 sm:min-h-10 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className="sm:justify-self-end">
        <AiSideLabel />
      </div>
      <div className="order-last col-span-full flex justify-self-center sm:order-none sm:col-span-1 sm:gap-2">
        <IconButton
          label="Undo move"
          icon={<Undo2 className="size-4" />}
          disabled={!canUndo}
          onClick={undoMove}
        />
        <IconButton
          label="Redo move"
          icon={<Redo2 className="size-4" />}
          disabled={!canRedo}
          onClick={redoMove}
        />
        {children}
      </div>
      <div className="flex items-center gap-2 justify-self-end sm:justify-self-start">
        {gameInfo}
      </div>
    </div>
  );
}

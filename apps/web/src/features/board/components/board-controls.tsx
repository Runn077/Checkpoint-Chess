import { IconButton } from "@chess-chat/ui/components/icon-button";
import { Redo2, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import { useGameStore } from "../store";
import { AiSideLabel } from "./ai-side-label";

type BoardControlsProps = { children?: ReactNode };

/** The buttons under the board, followed by its children. */
export function BoardControls({ children }: BoardControlsProps) {
  const canUndo = useGameStore((state) => state.moves.length > 0);
  const canRedo = useGameStore((state) => state.undoneMoves.length > 0);
  const undoMove = useGameStore((state) => state.undoMove);
  const redoMove = useGameStore((state) => state.redoMove);

  return (
    // Equal outer columns keep the buttons in place when the label changes.
    <div className="grid items-center justify-items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
      <div className="sm:justify-self-end">
        <AiSideLabel />
      </div>
      <div className="flex sm:gap-2">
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
    </div>
  );
}

import { IconButton } from "@chess-chat/ui/components/icon-button";
import { Redo2, Undo2 } from "lucide-react";
import { useGameStore } from "../store";
import { SidePicker } from "./side-picker";

/** The buttons under the board. */
export function BoardControls() {
  const canUndo = useGameStore((state) => state.moves.length > 0);
  const canRedo = useGameStore((state) => state.undoneMoves.length > 0);
  const undoMove = useGameStore((state) => state.undoMove);
  const redoMove = useGameStore((state) => state.redoMove);

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      <SidePicker />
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
      </div>
    </div>
  );
}

import { Button } from "@checkpoint-chess/ui/components/button";
import { useGameLines, useGameStore } from "@/features/board";

/**
 * Says that the board shows a branch, with the way back to where it left the
 * game. In the game itself it shows nothing.
 */
export function BranchNote() {
  const { gameMoves, movesInGame, isOnBranch } = useGameLines();
  const goToMove = useGameStore((state) => state.goToMove);
  if (!isOnBranch) return null;
  const lastGameMove = gameMoves[movesInGame - 1];

  return (
    <div className="flex shrink-0 items-center gap-2 border-border border-b px-4 py-2 text-sm">
      <p role="status" className="min-w-0 flex-1 text-muted-foreground">
        {lastGameMove
          ? `Your branch after ${lastGameMove.label}`
          : "Your branch from the start"}
      </p>
      <Button
        variant="secondary"
        size="compact"
        onClick={() => goToMove(movesInGame, gameMoves)}
      >
        Back to game
      </Button>
    </div>
  );
}

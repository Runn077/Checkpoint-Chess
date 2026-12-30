import type { PlayerGamesProblem } from "@checkpoint-chess/chesscom/player-games";
import { Button } from "@checkpoint-chess/ui/components/button";
import { PROBLEM_WORDS } from "../game-words";

type LoadProblemProps = {
  problem: PlayerGamesProblem;
  onRetry: () => void;
};

/** Why there are no games to show, and what the person can do about it. */
export function LoadProblem({ problem, onRetry }: LoadProblemProps) {
  // Asking again about the same wrong name can't help.
  const canRetry = problem !== "invalid-username" && problem !== "not-found";
  return (
    <div role="alert" className="flex flex-col items-start gap-2 text-sm">
      <p className="text-destructive">{PROBLEM_WORDS[problem]}</p>
      {canRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

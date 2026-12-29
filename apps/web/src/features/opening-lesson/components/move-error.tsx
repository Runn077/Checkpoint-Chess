import { Button } from "@checkpoint-chess/ui/components/button";

/** Says that the opponent can't move, with a way to go on. */
export function MoveError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2">
      <p className="text-destructive">Stockfish couldn't choose a move.</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

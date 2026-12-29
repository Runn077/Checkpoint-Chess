import { Button } from "@checkpoint-chess/ui/components/button";

/** Says why some answers are missing. */
export function AnswersError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      <p className="text-destructive">
        Stockfish didn't answer, so some answers are missing.
      </p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

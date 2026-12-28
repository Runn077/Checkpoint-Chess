import { Button } from "@checkpoint-chess/ui/components/button";
import { useEvaluationStore } from "../store";

/** Shows when Stockfish couldn't score the position. Otherwise nothing. */
export function EvaluationError({ fen }: { fen: string }) {
  const hasFailed = useEvaluationStore(({ failedFens }) => failedFens.has(fen));
  const retryFailed = useEvaluationStore((state) => state.retryFailed);
  if (!hasFailed) return null;

  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      <p className="text-destructive">No score.</p>
      <Button variant="secondary" onClick={retryFailed}>
        Try again
      </Button>
    </div>
  );
}

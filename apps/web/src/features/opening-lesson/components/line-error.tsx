import { Button } from "@checkpoint-chess/ui/components/button";
import { MoveStatsNote } from "@/features/move-stats";
import type { MainLine } from "../find-main-line";

type LineErrorProps = {
  status: MainLine["status"];
  onRetry: () => void;
};

/** Says why the line ends early, with a way to go on. Otherwise nothing. */
export function LineError({ status, onRetry }: LineErrorProps) {
  if (status === "noStats") {
    return <MoveStatsNote stats="unavailable" onRetry={onRetry} />;
  }
  if (status === "noEngine") {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2">
        <p className="text-destructive">
          Stockfish didn't answer, so the line ends early.
        </p>
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  return null;
}

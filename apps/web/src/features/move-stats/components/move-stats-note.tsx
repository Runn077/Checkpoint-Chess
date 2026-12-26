import { Button } from "@checkpoint-chess/ui/components/button";
import type { MoveStatsState } from "../hooks/use-move-stats";
import { gameCountWords, PROBLEM_WORDS } from "../stats-words";
import { useMoveStatsStore } from "../store";

type MoveStatsNoteProps = {
  stats: MoveStatsState;
};

/** Says where the percentages come from, or why there are none. */
export function MoveStatsNote({ stats }: MoveStatsNoteProps) {
  const problem = useMoveStatsStore((state) => state.problem);
  const retry = useMoveStatsStore((state) => state.retry);

  if (stats === "unavailable") {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-x-2">
        <p className="text-muted-foreground">
          {problem && PROBLEM_WORDS[problem]}
        </p>
        <Button variant="secondary" size="compact" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <p role="status" className="text-muted-foreground text-xs">
      {stats === "loading"
        ? "Loading how often moves are played"
        : gameCountWords(stats)}
    </p>
  );
}

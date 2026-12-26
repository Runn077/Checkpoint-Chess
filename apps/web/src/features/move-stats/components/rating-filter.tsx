import { Select } from "@checkpoint-chess/ui/components/select";
import { HIGHEST_OPTIONS, LOWEST_OPTIONS } from "../rating-options";
import { useMoveStatsStore } from "../store";

/** Chooses the ratings of the players whose games count. */
export function RatingFilter() {
  const { lowest, highest } = useMoveStatsStore((state) => state.ratingRange);
  const setLowest = useMoveStatsStore((state) => state.setLowest);
  const setHighest = useMoveStatsStore((state) => state.setHighest);
  const hasProblem = useMoveStatsStore((state) => state.problem !== null);
  // Without numbers there is nothing to filter.
  if (hasProblem) return null;

  return (
    <fieldset
      aria-label="Player rating"
      title="Count only games of players with these Lichess ratings"
      className="flex items-center gap-1 text-muted-foreground"
    >
      Elo
      <Select
        aria-label="Lowest rating"
        options={LOWEST_OPTIONS}
        value={lowest}
        onValueChange={setLowest}
      />
      to
      <Select
        aria-label="Highest rating"
        options={HIGHEST_OPTIONS}
        value={highest}
        onValueChange={setHighest}
      />
    </fieldset>
  );
}

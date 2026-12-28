import { MoveStatsNote } from "@/features/move-stats";

type RankingNoteProps = {
  isLoading: boolean;
  hasProblem: boolean;
  /** Says how the cards are ordered. */
  orderWords: string;
};

/** Says how the cards are ordered, or why the order isn't by popularity. */
export function RankingNote({
  isLoading,
  hasProblem,
  orderWords,
}: RankingNoteProps) {
  if (hasProblem) {
    return (
      <div className="text-sm">
        <MoveStatsNote stats="unavailable" />
      </div>
    );
  }
  return (
    <p role="status" className="text-muted-foreground text-sm">
      {isLoading ? "Looking up the most played on Lichess" : orderWords}
    </p>
  );
}

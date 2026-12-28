import { useGameStore } from "@/features/board";
import { MoveStatsNote, useMoveStats } from "@/features/move-stats";

/** Says why the opponent makes no mistakes for now. Otherwise nothing. */
export function MistakesError() {
  const stats = useMoveStats(useGameStore((state) => state.fen));
  if (stats !== "unavailable") return null;

  return (
    <div className="flex flex-col gap-1">
      <p>No common mistakes for now, so the opponent plays the main line.</p>
      <MoveStatsNote stats={stats} />
    </div>
  );
}

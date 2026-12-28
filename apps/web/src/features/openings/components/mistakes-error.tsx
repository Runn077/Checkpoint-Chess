import { useGameStore } from "@/features/board";
import { MoveStatsNote, useMoveStats } from "@/features/move-stats";

/** Says why the opponent makes no mistakes for now. Otherwise nothing. */
export function MistakesError() {
  const stats = useMoveStats(useGameStore((state) => state.fen));
  if (stats !== "unavailable") return null;

  return (
    <div className="flex flex-col gap-1">
      <p>The opponent plays the main line for now.</p>
      <MoveStatsNote stats={stats} />
    </div>
  );
}

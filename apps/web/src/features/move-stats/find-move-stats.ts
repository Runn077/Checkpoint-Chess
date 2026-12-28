import type { MoveStats } from "@checkpoint-chess/lichess/move-stats";
import { loadMoveStats } from "./load-move-stats";
import { statsKey, useMoveStatsStore } from "./store";

/**
 * How often moves were played in a position, from an earlier answer if there is
 * one. Null while lookups are failing, until the person tries again.
 */
export async function findMoveStats(
  fen: string,
  signal: AbortSignal,
): Promise<MoveStats | null> {
  const { ratingRange, statsByKey, problem, addResult } =
    useMoveStatsStore.getState();
  const key = statsKey(fen, ratingRange);
  const known = statsByKey.get(key);
  if (known || problem !== null) return known ?? null;

  const result = await loadMoveStats(fen, ratingRange, signal);
  if (signal.aborted) return null;
  addResult(key, result);
  return result.ok ? result.value : null;
}

import type {
  MoveStats,
  RatingRange,
} from "@checkpoint-chess/lichess/move-stats";
import { loadMoveStats } from "./load-move-stats";
import { statsKey, useMoveStatsStore } from "./store";

/**
 * How often moves were played in a position, from an earlier answer if there is
 * one. Null while lookups are failing, until the person tries again. It counts
 * the players in the Elo filter, unless it gets other ratings.
 */
export async function findMoveStats(
  fen: string,
  signal: AbortSignal,
  ratings?: RatingRange,
): Promise<MoveStats | null> {
  const {
    ratingRange: filteredRatings,
    statsByKey,
    problem,
    addResult,
  } = useMoveStatsStore.getState();
  const ratingRange = ratings ?? filteredRatings;
  const key = statsKey(fen, ratingRange);
  const known = statsByKey.get(key);
  if (known || problem !== null) return known ?? null;

  const result = await loadMoveStats(fen, ratingRange, signal);
  if (signal.aborted) return null;
  addResult(key, result);
  return result.ok ? result.value : null;
}

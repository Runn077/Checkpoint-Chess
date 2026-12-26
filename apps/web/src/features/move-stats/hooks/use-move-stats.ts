import type { MoveStats } from "@checkpoint-chess/lichess/move-stats";
import { statsKey, useMoveStatsStore } from "../store";

export type MoveStatsState = MoveStats | "loading" | "unavailable";

/** How often moves were played in a position. It doesn't start the lookup. */
export function useMoveStats(fen: string): MoveStatsState {
  return useMoveStatsStore(
    ({ statsByKey, ratingRange, problem }) =>
      statsByKey.get(statsKey(fen, ratingRange)) ??
      (problem === null ? "loading" : "unavailable"),
  );
}

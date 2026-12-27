import { useEffect } from "react";
import { loadMoveStats } from "../load-move-stats";
import { statsKey, useMoveStatsStore } from "../store";

/**
 * Going quickly through a game skips the positions on the way. It is longer than
 * a step while undo or redo is held, which takes up to 400ms.
 */
const LOOKUP_DELAY_MS = 450;

/** Looks a position up, unless its answer is known or lookups are failing. */
export function useLoadMoveStats(fen: string) {
  const ratingRange = useMoveStatsStore((state) => state.ratingRange);
  const addResult = useMoveStatsStore((state) => state.addResult);
  const key = statsKey(fen, ratingRange);
  const isNeeded = useMoveStatsStore(
    ({ problem, statsByKey }) => problem === null && !statsByKey.has(key),
  );

  useEffect(() => {
    if (!isNeeded) return;
    const loading = new AbortController();
    const timer = setTimeout(async () => {
      const result = await loadMoveStats(fen, ratingRange, loading.signal);
      if (!loading.signal.aborted) addResult(key, result);
    }, LOOKUP_DELAY_MS);
    return () => {
      clearTimeout(timer);
      loading.abort();
    };
  }, [isNeeded, fen, ratingRange, key, addResult]);
}

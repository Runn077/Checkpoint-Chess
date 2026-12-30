import {
  type SavedMoveStats,
  savedMoveStatsSchema,
} from "@checkpoint-chess/lichess/move-stats";
import { ALL_RATINGS, statsKey, useMoveStatsStore } from "./store";

/** Made by scripts/save-move-stats.ts. */
const SAVED_STATS_PATH = "/move-stats/positions.json";

/** After this, the numbers are looked up instead. */
const LOAD_TIMEOUT_MS = 5000;

let loading: Promise<void> | null = null;

/**
 * Adds the numbers that come with the app to the store, the first time they are
 * needed. Without them, each position is looked up like any other.
 */
export function addSavedStats(): Promise<void> {
  loading ??= loadSavedStats().then(addToStore, (error: unknown) => {
    console.error("Loading the saved move stats failed:", error);
  });
  return loading;
}

async function loadSavedStats(): Promise<SavedMoveStats> {
  const response = await fetch(SAVED_STATS_PATH, {
    signal: AbortSignal.timeout(LOAD_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${response.url}: ${response.status}`);
  return savedMoveStatsSchema.parse(await response.json());
}

function addToStore(saved: SavedMoveStats) {
  const added = Object.entries(saved).map(
    ([position, stats]) => [statsKey(position, ALL_RATINGS), stats] as const,
  );
  useMoveStatsStore.setState(({ statsByKey }) => ({
    // Answers from this visit are newer, so they win.
    statsByKey: new Map([...added, ...statsByKey]),
  }));
}

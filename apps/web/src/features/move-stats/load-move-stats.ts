import { positionKey } from "@checkpoint-chess/chess-core";
import {
  type MoveStatsResult,
  moveStatsProblemSchema,
  moveStatsSchema,
  type RatingRange,
} from "@checkpoint-chess/lichess/move-stats";

/** After this, the app carries on without the numbers. */
const LOAD_TIMEOUT_MS = 5000;

/** Asks our server how often each move was played in a position. */
export async function loadMoveStats(
  fen: string,
  { lowest, highest }: RatingRange,
  signal: AbortSignal,
): Promise<MoveStatsResult> {
  const query = new URLSearchParams({
    fen: positionKey(fen),
    lowest: String(lowest),
    highest: String(highest),
  });
  try {
    const response = await fetch(`/api/move-stats?${query}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(LOAD_TIMEOUT_MS)]),
    });
    const body: unknown = await response.json();
    return response.ok
      ? { ok: true, value: moveStatsSchema.parse(body) }
      : { ok: false, problem: moveStatsProblemSchema.parse(body) };
  } catch (error) {
    if (!signal.aborted) console.error("Loading move stats failed:", error);
    return { ok: false, problem: "failed" };
  }
}

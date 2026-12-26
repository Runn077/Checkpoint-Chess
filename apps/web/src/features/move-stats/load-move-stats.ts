import { positionKey } from "@checkpoint-chess/chess-core";
import {
  type MoveStatsResult,
  moveStatsProblemSchema,
  moveStatsSchema,
  type RatingRange,
} from "@checkpoint-chess/lichess/move-stats";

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
    const response = await fetch(`/api/move-stats?${query}`, { signal });
    const body: unknown = await response.json();
    return response.ok
      ? { ok: true, value: moveStatsSchema.parse(body) }
      : { ok: false, problem: moveStatsProblemSchema.parse(body) };
  } catch (error) {
    if (!signal.aborted) console.error("Loading move stats failed:", error);
    return { ok: false, problem: "failed" };
  }
}

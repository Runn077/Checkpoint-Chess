import type {
  MoveStats,
  MoveStatsResult,
} from "@checkpoint-chess/lichess/move-stats";

/** Keeps a whole run under Lichess's limit, which about 60 a minute can reach. */
export const LOOKUP_GAP_MS = 2_000;

/** Lichess asks for a full minute after "too many requests". This is a bit more. */
export const SLOW_DOWN_MS = 65_000;

type PatientLookupOptions = {
  ask: (fen: string) => Promise<MoveStatsResult>;
  wait: (ms: number) => Promise<void>;
};

/**
 * Looks up positions slowly. When Lichess says to slow down, it waits once in
 * the whole run. After that, or with any other problem, it throws instead of
 * asking again. Call it for one position at a time.
 */
export function createPatientLookup({ ask, wait }: PatientLookupOptions) {
  let hasSlowedDown = false;

  return async function lookUp(fen: string): Promise<MoveStats> {
    await wait(LOOKUP_GAP_MS);
    let result = await ask(fen);
    if (!result.ok && result.problem === "rate-limited" && !hasSlowedDown) {
      hasSlowedDown = true;
      await wait(SLOW_DOWN_MS);
      result = await ask(fen);
    }
    if (!result.ok)
      throw new Error(`The lookup ended with "${result.problem}".`);
    return result.value;
  };
}

import { positionKey } from "@checkpoint-chess/chess-core";
import {
  lookUpMoveStats,
  type MoveStatsRequest,
} from "@checkpoint-chess/lichess";
import {
  type MoveStats,
  type MoveStatsProblem,
  type MoveStatsResult,
  moveStatsSchema,
} from "@checkpoint-chess/lichess/move-stats";
import { unstable_cache } from "next/cache";
import { readFromRedis, saveInRedis } from "./redis-store";
import { allowLichessLookup } from "./visitor-limit";

/** The numbers barely change, so an answer is good for a month. */
export const MOVE_STATS_LIFETIME_SECONDS = 30 * 24 * 60 * 60;

/** Change this when MoveStats changes, so answers in the old shape aren't used. */
const CACHE_NAME = "move-stats-1";

/** Carries a problem past the cache, which saves everything but errors. */
class LookupError extends Error {
  constructor(readonly problem: MoveStatsProblem) {
    super(`The Lichess lookup ended with "${problem}".`);
  }
}

type LookupOptions = {
  visitor: string;
  abortSignal: AbortSignal;
};

/**
 * How often each move was played in a position, from the answers saved for all
 * visitors. It asks Lichess only when there is none, and only that counts
 * towards the visitor's limit.
 *
 * Next.js: unstable_cache keeps what a function returns on the server, like a
 * Redis cache in an Express app. After the lifetime, the next visitor still
 * gets the old answer at once, while a new one is fetched for those after.
 *
 * It keeps the answers in files, which a host such as Heroku deletes every day.
 * So if there is a Redis, they are in there too, and Lichess is asked last.
 */
export async function findSavedMoveStats(
  { fen, ratingRange }: MoveStatsRequest,
  { visitor, abortSignal }: LookupOptions,
): Promise<MoveStatsResult> {
  const position = positionKey(fen);
  const { lowest, highest } = ratingRange;
  const cacheKey = [CACHE_NAME, position, String(lowest), String(highest)];
  const redisKey = cacheKey.join(":");
  let isNew = false;

  async function askRedisThenLichess(): Promise<MoveStats> {
    const saved = parseMoveStats(await readFromRedis(redisKey));
    if (saved) return saved;

    if (!(await allowLichessLookup(visitor))) {
      throw new LookupError("too-many-requests");
    }
    const result = await lookUpMoveStats(
      { fen: position, ratingRange },
      { visitor, abortSignal },
    );
    if (!result.ok) throw new LookupError(result.problem);
    isNew = true;
    await saveInRedis(
      redisKey,
      JSON.stringify(result.value),
      MOVE_STATS_LIFETIME_SECONDS,
    );
    return result.value;
  }

  const findStats = unstable_cache(
    // Next.js: the function's code is part of the key, so a new version of the
    // app could lose every saved answer. A bound function hides its code.
    askRedisThenLichess.bind(null),
    cacheKey,
    { revalidate: MOVE_STATS_LIFETIME_SECONDS },
  );

  try {
    const value = await findStats();
    if (!isNew) console.info("Move stats: used a saved answer.");
    return { ok: true, value };
  } catch (error) {
    if (error instanceof LookupError) {
      return { ok: false, problem: error.problem };
    }
    console.error("Reading the saved move stats failed:", error);
    return { ok: false, problem: "failed" };
  }
}

/** Null when nothing is saved, or when it can't be read. */
function parseMoveStats(text: string | null): MoveStats | null {
  if (text === null) return null;
  try {
    return moveStatsSchema.parse(JSON.parse(text));
  } catch (error) {
    console.error("The move stats saved in Redis can't be read:", error);
    return null;
  }
}

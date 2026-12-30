import {
  createQueue,
  createTaskSharer,
  withTimeLimit,
} from "@checkpoint-chess/shared";
import { z } from "zod";
import {
  type MoveStatsProblem,
  type MoveStatsResult,
  RATING_GROUPS,
  type RatingRange,
} from "./move-stats";
import type { MoveStatsRequest } from "./parse-move-stats-request";

const EXPLORER_URL = "https://explorer.lichess.org/lichess";

/** Lichess may turn away apps that don't say what they are. */
const USER_AGENT = "chess-practice-app";

/** Leaves out bullet, where many moves are played only to save time. */
const SPEEDS = ["blitz", "rapid", "classical"];

/** More than are ever popular in one position. Lichess sends 12 by default. */
const MAX_MOVES = 30;

const LOOKUP_TIMEOUT_MS = 8000;

/** Lichess asks apps to wait a full minute after "too many requests". */
const RATE_LIMIT_PAUSE_MS = 60_000;

const HTTP_UNAUTHORIZED = 401;
const HTTP_FORBIDDEN = 403;
const HTTP_TOO_MANY_REQUESTS = 429;

const PROBLEMS: Partial<Record<number, MoveStatsProblem>> = {
  [HTTP_UNAUTHORIZED]: "invalid-token",
  [HTTP_FORBIDDEN]: "invalid-token",
  [HTTP_TOO_MANY_REQUESTS]: "rate-limited",
};

const tokenSchema = z.string().trim().min(1);

const resultsSchema = z.object({
  white: z.number(),
  draws: z.number(),
  black: z.number(),
});

const explorerSchema = resultsSchema.extend({
  moves: z.array(resultsSchema.extend({ san: z.string() })),
});

/** Lichess asks for one request at a time. */
const runNext = createQueue();

/** Visitors who want the same numbers at the same time share one request. */
const shareLookup = createTaskSharer<MoveStatsResult>();

/** Until then, Lichess gets no requests. */
let pausedUntilMs = 0;

/** Asks Lichess how often each move was played in a position. */
export async function lookUpMoveStats(
  { fen, ratingRange }: MoveStatsRequest,
  abortSignal: AbortSignal,
): Promise<MoveStatsResult> {
  const token = tokenSchema.safeParse(process.env.LICHESS_TOKEN);
  if (!token.success) return { ok: false, problem: "missing-token" };

  const query = new URLSearchParams({
    fen,
    speeds: SPEEDS.join(","),
    ratings: groupsIn(ratingRange).join(","),
    moves: String(MAX_MOVES),
    topGames: "0",
    recentGames: "0",
  });

  try {
    const url = `${EXPLORER_URL}?${query}`;
    return await shareLookup(
      url,
      (sharedSignal) =>
        runNext(() =>
          withTimeLimit(
            (signal) => askLichess(url, token.data, signal),
            LOOKUP_TIMEOUT_MS,
            sharedSignal,
          ),
        ),
      abortSignal,
    );
  } catch (error) {
    // The browser stops a lookup when the board moves on. That's no problem.
    if (!abortSignal.aborted) console.error("Lichess lookup failed:", error);
    return { ok: false, problem: "failed" };
  }
}

async function askLichess(
  url: string,
  token: string,
  abortSignal: AbortSignal,
): Promise<MoveStatsResult> {
  // Checked here, so it also stops the lookups that were already in the queue.
  if (Date.now() < pausedUntilMs) return { ok: false, problem: "rate-limited" };

  console.info("Move stats: asked Lichess.");
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "User-Agent": USER_AGENT },
    signal: abortSignal,
  });
  if (response.status === HTTP_TOO_MANY_REQUESTS) {
    pausedUntilMs = Date.now() + RATE_LIMIT_PAUSE_MS;
  }
  if (!response.ok) {
    console.error(`Lichess answered with status ${response.status}.`);
    return { ok: false, problem: PROBLEMS[response.status] ?? "failed" };
  }

  const position = explorerSchema.parse(await response.json());
  return {
    ok: true,
    value: {
      gameCount: countGames(position),
      moves: position.moves.map((move) => ({
        san: move.san,
        gameCount: countGames(move),
      })),
    },
  };
}

function groupsIn({ lowest, highest }: RatingRange) {
  return RATING_GROUPS.filter((group) => group >= lowest && group <= highest);
}

function countGames({ white, draws, black }: z.infer<typeof resultsSchema>) {
  return white + draws + black;
}

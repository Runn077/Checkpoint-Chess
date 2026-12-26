import { createQueue } from "@checkpoint-chess/shared";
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
    return await runNext(() =>
      askLichess(`${EXPLORER_URL}?${query}`, token.data, abortSignal),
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
  // It may have been stopped while it waited for its turn.
  abortSignal.throwIfAborted();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "User-Agent": USER_AGENT },
    signal: AbortSignal.any([
      abortSignal,
      AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    ]),
  });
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

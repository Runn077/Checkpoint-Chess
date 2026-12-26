import { createQueue } from "@checkpoint-chess/shared";
import { z } from "zod";
import {
  type ArchivedGame,
  archivedGameSchema,
  endOf,
  isStandardGame,
  toPlayerGame,
  writtenUsername,
} from "./archived-game";
import {
  MAX_DAYS,
  type PlayerGame,
  type PlayerGames,
  type PlayerGamesProblem,
  type PlayerGamesResult,
  usernameSchema,
} from "./player-games";

const PLAYER_URL = "https://api.chess.com/pub/player";

/** Says what is asking, without anything about the person who uses it. */
const USER_AGENT = "chess-practice-app";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** The part of a date such as "2026-12-26T09:30:00Z" that names its month. */
const YEAR_AND_MONTH_LENGTH = "2026-12".length;

/** A month of a very active player is several megabytes. */
const REQUEST_TIMEOUT_MS = 15_000;

const HTTP_NOT_FOUND = 404;
const HTTP_GONE = 410;
const HTTP_TOO_MANY_REQUESTS = 429;

const PROBLEMS: Partial<Record<number, PlayerGamesProblem>> = {
  [HTTP_NOT_FOUND]: "not-found",
  [HTTP_GONE]: "not-found",
  [HTTP_TOO_MANY_REQUESTS]: "rate-limited",
};

/** The addresses of the months with games, oldest first. */
const monthsSchema = z.object({ archives: z.array(z.string()) });

const monthSchema = z.object({ games: z.array(archivedGameSchema) });

/** Chess.com may turn away requests that run at the same time. */
const runNext = createQueue();

/** An answer from chess.com that isn't what we asked for. */
class ChesscomError extends Error {
  constructor(readonly status: number) {
    super(`Chess.com answered with status ${status}.`);
  }
}

/** Asks chess.com for a player's games of the last MAX_DAYS days. */
export async function lookUpPlayerGames(
  input: unknown,
  abortSignal: AbortSignal,
): Promise<PlayerGamesResult> {
  const username = usernameSchema.safeParse(input);
  if (!username.success) return { ok: false, problem: "invalid-username" };

  try {
    return { ok: true, value: await recentGames(username.data, abortSignal) };
  } catch (error) {
    const problem =
      (error instanceof ChesscomError && PROBLEMS[error.status]) || "failed";
    // A new search stops the one before it, and a typo is no fault of ours.
    if (!abortSignal.aborted && problem !== "not-found") {
      console.error("Chess.com lookup failed:", error);
    }
    return { ok: false, problem };
  }
}

async function recentGames(
  username: string,
  abortSignal: AbortSignal,
): Promise<PlayerGames> {
  // Chess.com's addresses use the name in lower case.
  const playerUrl = `${PLAYER_URL}/${username.toLowerCase()}`;
  const { archives } = monthsSchema.parse(
    await askChesscom(`${playerUrl}/games/archives`, abortSignal),
  );

  const oldestEnd = Date.now() - MAX_DAYS * MS_PER_DAY;
  const oldestMonth = monthOf(oldestEnd);
  const recent: ArchivedGame[] = [];
  for (const archive of archives) {
    // Built from our own address, so the answer can't send us elsewhere.
    const [year, month] = archive.split("/").slice(-2);
    if (`${year}-${month}` < oldestMonth) continue;
    const { games } = monthSchema.parse(
      await askChesscom(`${playerUrl}/games/${year}/${month}`, abortSignal),
    );
    recent.push(...games.filter((game) => endOf(game) >= oldestEnd));
  }
  recent.sort((a, b) => endOf(b) - endOf(a));

  const [newest] = recent;
  const standard = recent.filter(isStandardGame);
  return {
    username: newest ? writtenUsername(newest, username) : username,
    games: standard
      .map((game) => toPlayerGame(game, username))
      .filter((game): game is PlayerGame => game !== null),
    hasOtherVariants: standard.length < recent.length,
  };
}

/** The month of a time, such as "2026-12". Text in this form sorts by date. */
function monthOf(time: number) {
  return new Date(time).toISOString().slice(0, YEAR_AND_MONTH_LENGTH);
}

function askChesscom(url: string, abortSignal: AbortSignal): Promise<unknown> {
  return runNext(async () => {
    // It may have been stopped while it waited for its turn.
    abortSignal.throwIfAborted();
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.any([
        abortSignal,
        AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ]),
    });
    if (!response.ok) throw new ChesscomError(response.status);
    return response.json();
  });
}

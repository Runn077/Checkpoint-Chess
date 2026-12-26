import { createQueue } from "@checkpoint-chess/shared";
import { z } from "zod";
import {
  archivedGameSchema,
  isStandardGame,
  toPlayerGame,
} from "./archived-game";
import {
  type PlayerGame,
  type PlayerGames,
  type PlayerGamesProblem,
  type PlayerGamesResult,
  usernameSchema,
} from "./player-games";

const PLAYER_URL = "https://api.chess.com/pub/player";

/** Says what is asking, without anything about the person who uses it. */
const USER_AGENT = "chess-practice-app";

const MAX_GAMES = 20;

/** Chess.com keeps games by month. This limits the wait for rare players. */
const MAX_MONTHS = 4;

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

/** Asks chess.com for a player's newest games. */
export async function lookUpPlayerGames(
  input: unknown,
  abortSignal: AbortSignal,
): Promise<PlayerGamesResult> {
  const username = usernameSchema.safeParse(input);
  if (!username.success) return { ok: false, problem: "invalid-username" };

  try {
    return { ok: true, value: await newestGames(username.data, abortSignal) };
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

async function newestGames(
  username: string,
  abortSignal: AbortSignal,
): Promise<PlayerGames> {
  // Chess.com's addresses use the name in lower case.
  const playerUrl = `${PLAYER_URL}/${username.toLowerCase()}`;
  const { archives } = monthsSchema.parse(
    await askChesscom(`${playerUrl}/games/archives`, abortSignal),
  );

  const games: PlayerGame[] = [];
  let hasOtherVariants = false;
  for (const archive of archives.slice(-MAX_MONTHS).reverse()) {
    // Built from our own address, so the answer can't send us elsewhere.
    const [year, month] = archive.split("/").slice(-2);
    const answer = monthSchema.parse(
      await askChesscom(`${playerUrl}/games/${year}/${month}`, abortSignal),
    );
    const newestFirst = answer.games.sort((a, b) => b.end_time - a.end_time);
    for (const archived of newestFirst) {
      if (games.length === MAX_GAMES) break;
      if (!isStandardGame(archived)) {
        hasOtherVariants = true;
        continue;
      }
      const game = toPlayerGame(archived, username);
      if (game) games.push(game);
    }
    if (games.length === MAX_GAMES) break;
  }
  return { games, hasOtherVariants };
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

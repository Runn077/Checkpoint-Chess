import {
  type ChesscomResult,
  MAX_DAYS,
  type PlayerGames,
  playerGamesProblemSchema,
  playerGamesSchema,
  playerMonthsSchema,
} from "@checkpoint-chess/chesscom/player-games";
import { gamesWithin } from "./day-range";

/** Asks our server which recent months a player has games in, newest first. */
export function loadPlayerMonths(
  username: string,
  signal: AbortSignal,
): Promise<ChesscomResult<string[]>> {
  const query = new URLSearchParams({ username });
  return ask(`/api/player-months?${query}`, playerMonthsSchema, signal);
}

/**
 * Asks our server for a player's games of one month. The browser may answer
 * with a copy from days ago, so games that are too old by now are left out.
 */
export async function loadPlayerGames(
  username: string,
  month: string,
  signal: AbortSignal,
): Promise<ChesscomResult<PlayerGames>> {
  const query = new URLSearchParams({ username, month });
  const result = await ask(
    `/api/player-games?${query}`,
    playerGamesSchema,
    signal,
  );
  if (!result.ok) return result;
  const games = gamesWithin(result.value.games, MAX_DAYS, Date.now());
  return { ok: true, value: { ...result.value, games } };
}

async function ask<T>(
  address: string,
  schema: { parse: (body: unknown) => T },
  signal: AbortSignal,
): Promise<ChesscomResult<T>> {
  try {
    const response = await fetch(address, { signal });
    const body: unknown = await response.json();
    return response.ok
      ? { ok: true, value: schema.parse(body) }
      : { ok: false, problem: playerGamesProblemSchema.parse(body) };
  } catch (error) {
    if (!signal.aborted) console.error("Loading games failed:", error);
    return { ok: false, problem: "failed" };
  }
}

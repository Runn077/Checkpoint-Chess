import {
  type ChesscomResult,
  type PlayerGames,
  playerGamesProblemSchema,
  playerGamesSchema,
  playerMonthsSchema,
} from "@checkpoint-chess/chesscom/player-games";

/** Asks our server which recent months a player has games in, newest first. */
export function loadPlayerMonths(
  username: string,
  signal: AbortSignal,
): Promise<ChesscomResult<string[]>> {
  const query = new URLSearchParams({ username });
  return ask(`/api/player-months?${query}`, playerMonthsSchema, signal);
}

/** Asks our server for a player's games of one month. */
export function loadPlayerGames(
  username: string,
  month: string,
  signal: AbortSignal,
): Promise<ChesscomResult<PlayerGames>> {
  const query = new URLSearchParams({ username, month });
  return ask(`/api/player-games?${query}`, playerGamesSchema, signal);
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

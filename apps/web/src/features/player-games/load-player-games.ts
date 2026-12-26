import {
  type PlayerGamesResult,
  playerGamesProblemSchema,
  playerGamesSchema,
} from "@checkpoint-chess/chesscom/player-games";

/** Asks our server for a chess.com player's recent games. */
export async function loadPlayerGames(
  username: string,
  signal: AbortSignal,
): Promise<PlayerGamesResult> {
  const query = new URLSearchParams({ username });
  try {
    const response = await fetch(`/api/player-games?${query}`, { signal });
    const body: unknown = await response.json();
    return response.ok
      ? { ok: true, value: playerGamesSchema.parse(body) }
      : { ok: false, problem: playerGamesProblemSchema.parse(body) };
  } catch (error) {
    if (!signal.aborted) console.error("Loading games failed:", error);
    return { ok: false, problem: "failed" };
  }
}

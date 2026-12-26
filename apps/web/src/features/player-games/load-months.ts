import type {
  PlayerGames,
  PlayerGamesProblem,
} from "@checkpoint-chess/chesscom/player-games";
import { loadPlayerGames } from "./load-player-games";

/** How far loading a player's games has come. */
export type LoadProgress = {
  /** The games that are here so far. */
  found: PlayerGames;
  /** The months that aren't here yet, newest first. */
  missingMonths: string[];
  /** Why loading stopped before the missing months, or null if it didn't. */
  problem: PlayerGamesProblem | null;
};

/** What happens with the games that aren't here. */
export type OlderGames = "loaded" | "loading" | "failed";

export function olderGamesOf({
  missingMonths,
  problem,
}: LoadProgress): OlderGames {
  if (missingMonths.length === 0) return "loaded";
  return problem ? "failed" : "loading";
}

/**
 * Adds the missing months one after another, because chess.com may turn away
 * requests that run at the same time. Stops at a problem, so there is never a
 * gap between the loaded games.
 */
export async function loadMonths(
  start: Omit<LoadProgress, "problem">,
  signal: AbortSignal,
  onProgress: (progress: LoadProgress) => void,
): Promise<void> {
  let { found, missingMonths } = start;
  onProgress({ found, missingMonths, problem: null });

  for (const month of start.missingMonths) {
    const result = await loadPlayerGames(found.username, month, signal);
    if (signal.aborted) return;
    if (!result.ok) {
      onProgress({ found, missingMonths, problem: result.problem });
      return;
    }
    found = addOlderGames(found, result.value);
    missingMonths = missingMonths.slice(1);
    onProgress({ found, missingMonths, problem: null });
  }
}

function addOlderGames(newer: PlayerGames, older: PlayerGames): PlayerGames {
  return {
    // The newest game shows how its owner writes the username now.
    username: newer.games.length > 0 ? newer.username : older.username,
    games: [...newer.games, ...older.games],
    hasOtherVariants: newer.hasOtherVariants || older.hasOtherVariants,
  };
}

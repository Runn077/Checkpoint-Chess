import { z } from "zod";
import {
  archivedGameSchema,
  endOf,
  isStandardGame,
  toPlayerGame,
  writtenUsername,
} from "./archived-game";
import {
  askChesscom,
  explainProblems,
  type LookupOptions,
} from "./ask-chesscom";
import { oldestEnd } from "./oldest-end";
import {
  type ChesscomResult,
  monthSchema,
  type PlayerGame,
  type PlayerGames,
  usernameSchema,
} from "./player-games";

const archiveSchema = z.object({ games: z.array(archivedGameSchema) });

/**
 * Asks chess.com for a player's games of one month, such as "2026-12". Leaves
 * out the ones from before the last MAX_DAYS days.
 */
export async function lookUpPlayerGames(
  input: { username: unknown; month: unknown },
  options: LookupOptions,
): Promise<ChesscomResult<PlayerGames>> {
  const username = usernameSchema.safeParse(input.username);
  if (!username.success) return { ok: false, problem: "invalid-username" };

  return explainProblems(
    // The month is checked too, so that it can't lead to another address.
    () => gamesOfMonth(username.data, monthSchema.parse(input.month), options),
    options.abortSignal,
  );
}

async function gamesOfMonth(
  username: string,
  month: string,
  options: LookupOptions,
): Promise<PlayerGames> {
  const { games } = archiveSchema.parse(
    await askChesscom(username, month.replace("-", "/"), options),
  );
  const oldest = oldestEnd();
  const recent = games
    .filter((game) => endOf(game) >= oldest)
    .sort((a, b) => endOf(b) - endOf(a));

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

import { z } from "zod";

// What the browser and the server send each other. This file has no server
// code, so the browser may import it.

/** Longer than any chess.com username, to keep other text out of the address. */
const MAX_USERNAME_LENGTH = 50;

/** Letters, digits, - and _ are all that chess.com allows. */
export const usernameSchema = z
  .string()
  .trim()
  .max(MAX_USERNAME_LENGTH)
  .regex(/^[\w-]+$/);

export const playerGameSchema = z.object({
  id: z.string(),
  opponent: z.string(),
  /** The side the searched player had. */
  side: z.enum(["white", "black"]),
  /** How it ended for the searched player. */
  outcome: z.enum(["won", "drawn", "lost"]),
  /**
   * As chess.com writes it: seconds each, such as "600" or "180+2", or a move
   * and the seconds for it, such as "1/259200".
   */
  timeControl: z.string(),
  /** When it ended, in milliseconds since 1970. */
  endedAt: z.number(),
  pgn: z.string(),
});

export type PlayerGame = z.infer<typeof playerGameSchema>;

export const playerGamesSchema = z.object({
  /** Newest first. */
  games: z.array(playerGameSchema),
  /** Whether games with other rules or another start were left out. */
  hasOtherVariants: z.boolean(),
});

export type PlayerGames = z.infer<typeof playerGamesSchema>;

/** Why a search failed, for the browser to explain. */
export const playerGamesProblemSchema = z.enum([
  "invalid-username",
  "not-found",
  "rate-limited",
  "failed",
]);

export type PlayerGamesProblem = z.infer<typeof playerGamesProblemSchema>;

export type PlayerGamesResult =
  { ok: true; value: PlayerGames } | { ok: false; problem: PlayerGamesProblem };

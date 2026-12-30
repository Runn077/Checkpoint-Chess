import { z } from "zod";

// What the browser and the server send each other. This file has no server
// code, so the browser may import it.

/** How far back we look. It shows how someone plays now, and loads quickly. */
export const MAX_DAYS = 90;

/** Longer than any chess.com username, to keep other text out of the address. */
const MAX_USERNAME_LENGTH = 50;

/** Letters, digits, - and _ are all that chess.com allows. */
export const usernameSchema = z
  .string()
  .trim()
  .max(MAX_USERNAME_LENGTH)
  .regex(/^[\w-]+$/);

/** A calendar month such as "2026-12", the way chess.com stores games. */
export const monthSchema = z.string().regex(/^\d{4}-\d{2}$/);

/** The months to ask for, newest first. */
export const playerMonthsSchema = z.array(monthSchema);

/** How chess.com groups time controls. Each group has its own rating. */
export const timeClassSchema = z.enum(["rapid", "blitz", "bullet", "daily"]);

export type TimeClass = z.infer<typeof timeClassSchema>;

/** Why a game was over. "other" is for reasons we don't know. */
export const gameEndingSchema = z.enum([
  "checkmate",
  "resignation",
  "time",
  "abandonment",
  "repetition",
  "agreement",
  "stalemate",
  "insufficient-material",
  "fifty-moves",
  "other",
]);

export type GameEnding = z.infer<typeof gameEndingSchema>;

export const playerGameSchema = z.object({
  id: z.string(),
  opponent: z.string(),
  /** The side the searched player had. */
  side: z.enum(["white", "black"]),
  /** How it ended for the searched player. */
  outcome: z.enum(["won", "drawn", "lost"]),
  ending: gameEndingSchema,
  /** Such as "French Defense", or null without a known opening. */
  opening: z.string().nullable(),
  /**
   * As chess.com writes it: seconds each, such as "600" or "180+2", or a move
   * and the seconds for it, such as "1/259200".
   */
  timeControl: z.string(),
  timeClass: timeClassSchema,
  isRated: z.boolean(),
  /** The searched player's rating in this time class, after the game. */
  rating: z.number(),
  /** When it ended, in milliseconds since 1970. */
  endedAt: z.number(),
  /** The moves only, without details and clock times. */
  pgn: z.string(),
});

export type PlayerGame = z.infer<typeof playerGameSchema>;

export const playerGamesSchema = z.object({
  /** The username with the capitals its owner chose, if a game shows them. */
  username: z.string(),
  /** Newest first, and none older than MAX_DAYS days. */
  games: z.array(playerGameSchema),
  /** Whether games with other rules or another start were left out. */
  hasOtherVariants: z.boolean(),
});

export type PlayerGames = z.infer<typeof playerGamesSchema>;

/** Why a request failed, for the browser to explain. */
export const playerGamesProblemSchema = z.enum([
  "invalid-username",
  "not-found",
  /** Chess.com gets too many requests from all visitors together. */
  "rate-limited",
  /** This visitor asked for too much in a short time. */
  "too-many-requests",
  /** Too many visitors are waiting for an answer. */
  "busy",
  "failed",
]);

export type PlayerGamesProblem = z.infer<typeof playerGamesProblemSchema>;

export type ChesscomResult<T> =
  { ok: true; value: T } | { ok: false; problem: PlayerGamesProblem };

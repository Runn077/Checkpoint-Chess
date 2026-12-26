import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { z } from "zod";
import { gameEnding } from "./game-ending";
import { openingName } from "./opening-name";
import { type PlayerGame, timeClassSchema } from "./player-games";

/** What chess.com calls normal chess, as opposed to variants. */
const STANDARD_RULES = "chess";

const WIN = "win";
const ABORTED = "aborted";

const MS_PER_SECOND = 1000;

/**
 * What isn't a move: a detail such as [White "Anna"], a {clock time}, or the
 * "1..." that chess.com repeats before Black's move.
 */
const PGN_EXTRAS = /^\[.*$|\{[^}]*\}|\d+\.{3}/gm;

/** "win" for the winner, otherwise the reason, such as "resigned". */
const playerSchema = z.object({
  username: z.string(),
  result: z.string(),
  /** The rating after the game. */
  rating: z.number(),
});

export const archivedGameSchema = z.object({
  url: z.string(),
  rules: z.string(),
  time_control: z.string(),
  time_class: timeClassSchema,
  rated: z.boolean(),
  end_time: z.number(),
  /** Left out for some unusual games. */
  pgn: z.string().optional(),
  initial_setup: z.string().optional(),
  /** The address of the opening. Left out if chess.com doesn't know it. */
  eco: z.string().optional(),
  white: playerSchema,
  black: playerSchema,
});

export type ArchivedGame = z.infer<typeof archivedGameSchema>;

/** Whether it has the normal rules and starting position. */
export function isStandardGame({ rules, initial_setup }: ArchivedGame) {
  return (
    rules === STANDARD_RULES &&
    (!initial_setup || initial_setup === STARTING_FEN)
  );
}

/** When a game ended, in milliseconds since 1970. */
export function endOf({ end_time }: ArchivedGame) {
  return end_time * MS_PER_SECOND;
}

function isWhitePlayer({ white }: ArchivedGame, username: string) {
  return white.username.toLowerCase() === username.toLowerCase();
}

/** The player's username as this game writes it. */
export function writtenUsername(game: ArchivedGame, username: string) {
  return (isWhitePlayer(game, username) ? game.white : game.black).username;
}

/** The game as the player saw it, or null if there is nothing to open. */
export function toPlayerGame(
  game: ArchivedGame,
  username: string,
): PlayerGame | null {
  const { url, white, black, pgn } = game;
  const isAborted = [white.result, black.result].includes(ABORTED);
  if (!pgn || isAborted) return null;

  const isWhite = isWhitePlayer(game, username);
  const [player, opponent] = isWhite ? [white, black] : [black, white];
  return {
    id: url,
    opponent: opponent.username,
    side: isWhite ? "white" : "black",
    outcome: outcomeOf(player.result, opponent.result),
    ending: gameEnding(player.result === WIN ? opponent.result : player.result),
    opening: openingName(game.eco),
    timeControl: game.time_control,
    timeClass: game.time_class,
    isRated: game.rated,
    rating: player.rating,
    endedAt: endOf(game),
    pgn: onlyMoves(pgn),
  };
}

/** A very active player has thousands of games, so each has to be small. */
function onlyMoves(pgn: string) {
  return pgn.replace(PGN_EXTRAS, "").replace(/\s+/g, " ").trim();
}

function outcomeOf(
  playerResult: string,
  opponentResult: string,
): PlayerGame["outcome"] {
  if (playerResult === WIN) return "won";
  return opponentResult === WIN ? "lost" : "drawn";
}

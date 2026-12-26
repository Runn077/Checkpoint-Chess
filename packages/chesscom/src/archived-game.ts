import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { z } from "zod";
import type { PlayerGame } from "./player-games";

/** What chess.com calls normal chess, as opposed to variants. */
const STANDARD_RULES = "chess";

const WIN = "win";
const ABORTED = "aborted";

const MS_PER_SECOND = 1000;

/** "win" for the winner, otherwise the reason, such as "resigned". */
const playerSchema = z.object({ username: z.string(), result: z.string() });

export const archivedGameSchema = z.object({
  url: z.string(),
  rules: z.string(),
  time_control: z.string(),
  end_time: z.number(),
  /** Left out for some unusual games. */
  pgn: z.string().optional(),
  initial_setup: z.string().optional(),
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

/** The game as the player saw it, or null if there is nothing to open. */
export function toPlayerGame(
  game: ArchivedGame,
  username: string,
): PlayerGame | null {
  const { url, white, black, pgn, time_control, end_time } = game;
  const isAborted = [white.result, black.result].includes(ABORTED);
  if (!pgn || isAborted) return null;

  const isWhite = white.username.toLowerCase() === username.toLowerCase();
  const [player, opponent] = isWhite ? [white, black] : [black, white];
  return {
    id: url,
    opponent: opponent.username,
    side: isWhite ? "white" : "black",
    outcome: outcomeOf(player.result, opponent.result),
    timeControl: time_control,
    endedAt: end_time * MS_PER_SECOND,
    pgn,
  };
}

function outcomeOf(
  playerResult: string,
  opponentResult: string,
): PlayerGame["outcome"] {
  if (playerResult === WIN) return "won";
  return opponentResult === WIN ? "lost" : "drawn";
}

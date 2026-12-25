// Stockfish talks in lines of text called UCI, the standard for chess engines.

const BEST_MOVE_LINE = /^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/;
const RATING_LIMITS_LINE = /^option name UCI_Elo .*\bmin (\d+) max (\d+)/;

/** The lowest and highest rating that Stockfish can play at. */
export type RatingLimits = { min: number; max: number };

/** A rating to play at, or null for full strength. */
export type Rating = number | null;

/** Asks which options the engine has. One of them is the rating. */
export const LIST_OPTIONS_COMMAND = "uci";

type Search = { fen: string; rating: Rating; thinkMs: number };

/** The commands that ask for the best move in a position. */
export function searchCommands({ fen, rating, thinkMs }: Search): string[] {
  return [
    ...ratingCommands(rating),
    `position fen ${fen}`,
    `go movetime ${thinkMs}`,
  ];
}

/** The engine remembers its options, so full strength has to be set as well. */
function ratingCommands(rating: Rating): string[] {
  if (rating === null) return ["setoption name UCI_LimitStrength value false"];
  return [
    "setoption name UCI_LimitStrength value true",
    `setoption name UCI_Elo value ${rating}`,
  ];
}

/** Reads the chosen move, such as "e2e4" or "e7e8q". Null for any other line. */
export function parseBestMove(line: string): string | null {
  return BEST_MOVE_LINE.exec(line)?.[1] ?? null;
}

/** Reads the ratings the engine supports. Null for any other line. */
export function parseRatingLimits(line: string): RatingLimits | null {
  const match = RATING_LIMITS_LINE.exec(line);
  return match && { min: Number(match[1]), max: Number(match[2]) };
}

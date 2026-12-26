/** An address such as ".../openings/French-Defense-Exchange-Variation-3...exd5". */
const OPENINGS_PATH = "/openings/";

/** Where the moves after the name start, such as "-3.Nf3" or "...4.c3". */
const FIRST_MOVE = /-?\d+\.|\.{3}/;

/** What chess.com calls a game without a known opening. */
const NO_OPENING = "Undefined";

/**
 * An opening's own name ends with what kind of opening it is. The variation
 * comes after that.
 */
const NAME_WITHOUT_VARIATION =
  /^.*?\b(?:Attack|Defense|Gambit|Game|Opening|System)\b(?: (?:Accepted|Declined)\b)?/;

/**
 * Reads an opening such as "French Defense" from chess.com's address for it.
 * Leaves out the variation, because there are so many that most have one game.
 * Null if the game has no known opening.
 */
export function openingName(address: string | undefined): string | null {
  const [, path] = address?.split(OPENINGS_PATH) ?? [];
  const [name] = path?.split(FIRST_MOVE) ?? [];
  const words = name?.replaceAll("-", " ").trim();
  if (!words || words === NO_OPENING) return null;
  return NAME_WITHOUT_VARIATION.exec(words)?.[0] ?? words;
}

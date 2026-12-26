import { MAX_DAYS } from "./player-games";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** The earliest end of a game we show, in milliseconds since 1970. */
export function oldestEnd(): number {
  return Date.now() - MAX_DAYS * MS_PER_DAY;
}

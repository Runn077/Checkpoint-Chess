import {
  MAX_DAYS,
  type PlayerGame,
} from "@checkpoint-chess/chesscom/player-games";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** How many days back the page can look, shortest first. */
export const DAY_RANGES = [7, 30, MAX_DAYS] as const;

export type DayRange = (typeof DAY_RANGES)[number];

/** More games say more about a player, so the page opens with all of them. */
export const DEFAULT_DAY_RANGE: DayRange = MAX_DAYS;

/** Reads a range from text such as "30". Anything else gives the default. */
export function parseDayRange(text: string | null): DayRange {
  return DAY_RANGES.find((days) => String(days) === text) ?? DEFAULT_DAY_RANGE;
}

/** When a range starts, counted back from a time. */
function startOf(days: DayRange, until: number) {
  return until - days * MS_PER_DAY;
}

/** The games that ended in the last so many days, counted back from a time. */
export function gamesWithin(
  games: PlayerGame[],
  days: DayRange,
  until: number,
): PlayerGame[] {
  const oldestEnd = startOf(days, until);
  return games.filter(({ endedAt }) => endedAt >= oldestEnd);
}

/**
 * Whether games, newest first, go back further than a range. Then the older
 * ones that are still to come can't be in it.
 */
export function coversRange(
  games: PlayerGame[],
  days: DayRange,
  until: number,
): boolean {
  const oldest = games.at(-1);
  return oldest !== undefined && oldest.endedAt < startOf(days, until);
}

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

/** The games that ended in the last so many days, counted back from a time. */
export function gamesWithin(
  games: PlayerGame[],
  days: DayRange,
  until: number,
): PlayerGame[] {
  const oldestEnd = until - days * MS_PER_DAY;
  return games.filter(({ endedAt }) => endedAt >= oldestEnd);
}

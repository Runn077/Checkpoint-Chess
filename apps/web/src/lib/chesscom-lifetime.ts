const HOUR_SECONDS = 60 * 60;
const DAY_SECONDS = 24 * HOUR_SECONDS;
const MS_PER_SECOND = 1000;

/** The part of a date such as "2026-12-26T09:30:00Z" that names its month. */
const YEAR_AND_MONTH_LENGTH = "2026-12".length;

/** Chess.com can add a game late, so a month isn't finished right away. */
const LATE_GAMES_DAYS = 3;

/** For what can still change: the list of months, and the newest games. */
export const RECENT_LIFETIME_SECONDS = HOUR_SECONDS;

/** For a finished month, whose games stay the same. */
export const FINISHED_LIFETIME_SECONDS = 7 * DAY_SECONDS;

/** How long a browser may keep the games of a month such as "2026-12". */
export function gamesLifetimeSeconds(month: string | null): number {
  const lateGamesMs = LATE_GAMES_DAYS * DAY_SECONDS * MS_PER_SECOND;
  const oldestOpenMonth = new Date(Date.now() - lateGamesMs)
    .toISOString()
    .slice(0, YEAR_AND_MONTH_LENGTH);
  // Text such as "2026-12" sorts by date.
  const isFinished = month !== null && month < oldestOpenMonth;
  return isFinished ? FINISHED_LIFETIME_SECONDS : RECENT_LIFETIME_SECONDS;
}

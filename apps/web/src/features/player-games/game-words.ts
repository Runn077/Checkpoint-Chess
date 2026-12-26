import type {
  PlayerGame,
  PlayerGamesProblem,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import type { DayRange } from "./day-range";
import type { OlderGames } from "./load-months";
import type { RatingTrend } from "./player-stats";

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_DAY = 24 * 60 * 60;

/** Seconds for the game and maybe for each move, such as "180+2". */
const CLOCK = /^(\d+)(?:\+(\d+))?$/;

/** Seconds for one move, such as "1/259200". */
const DAILY = /^1\/(\d+)$/;

const dayFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const countFormat = new Intl.NumberFormat("en");
const rateFormat = new Intl.NumberFormat("en", { style: "percent" });
const changeFormat = new Intl.NumberFormat("en", { signDisplay: "always" });

export const PROBLEM_WORDS: Record<PlayerGamesProblem, string> = {
  "invalid-username":
    "A chess.com username has only letters, numbers, hyphens and underscores.",
  "not-found":
    "Chess.com has no player with this username. Check the spelling.",
  "rate-limited": "Chess.com needs a short break. Wait a minute.",
  failed: "Couldn't load the games from chess.com.",
};

export const OUTCOME_WORDS: Record<PlayerGame["outcome"], string> = {
  won: "Won",
  drawn: "Drawn",
  lost: "Lost",
};

export const SIDE_WORDS: Record<PlayerGame["side"], string> = {
  white: "White",
  black: "Black",
};

export const TIME_CLASS_WORDS: Record<TimeClass, string> = {
  rapid: "Rapid",
  blitz: "Blitz",
  bullet: "Bullet",
  daily: "Daily",
};

/** What a number says while games it needs aren't here. */
export const REST_WORDS: Record<Exclude<OlderGames, "loaded">, string> = {
  loading: "Loading",
  failed: "Older games are missing",
};

/** A time control as players say it, such as "3+2" or "10 min". */
export function timeControlWords(timeControl: string): string {
  const daily = DAILY.exec(timeControl);
  if (daily) {
    const days = Number(daily[1]) / SECONDS_PER_DAY;
    return `${days} ${days === 1 ? "day" : "days"} a move`;
  }

  const clock = CLOCK.exec(timeControl);
  if (!clock) return timeControl;
  const seconds = Number(clock[1]);
  const increment = Number(clock[2] ?? 0);
  if (increment > 0) return `${seconds / SECONDS_PER_MINUTE}+${increment}`;
  return seconds < SECONDS_PER_MINUTE
    ? `${seconds} sec`
    : `${seconds / SECONDS_PER_MINUTE} min`;
}

/** The day a game ended, where the person is. */
export function dayWords(endedAt: number): string {
  return dayFormat.format(endedAt);
}

/** A number of games, such as "1,943". */
export function countWords(count: number): string {
  return countFormat.format(count);
}

/** A share such as 0.52 as "52%", or a dash if it isn't known. */
export function rateWords(rate: number | null): string {
  return rate === null ? "–" : rateFormat.format(rate);
}

/** What happened to the rating in the chosen days, such as "+36 in 30 days". */
export function ratingChangeWords(
  rating: RatingTrend | null,
  days: DayRange,
): string {
  if (!rating) return "No rated games";
  if (rating.change === null) return "Too few rated games to compare";
  if (rating.change === 0) return `No change in ${days} days`;
  return `${changeFormat.format(rating.change)} in ${days} days`;
}

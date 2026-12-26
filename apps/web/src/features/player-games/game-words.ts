import type {
  PlayerGame,
  PlayerGamesProblem,
} from "@checkpoint-chess/chesscom/player-games";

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

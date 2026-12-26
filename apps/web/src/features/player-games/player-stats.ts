import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";

/** With fewer games, a single result would move the win rate too much. */
export const MIN_GAMES_FOR_RATE = 10;

export type RatingTrend = {
  current: number;
  /** Null when there is no earlier rated game to compare with. */
  change: number | null;
  /** Whether it compares with a game before the range, not one inside it. */
  hasEarlierGame: boolean;
};

/** How many games ended each way. */
export function countOutcomes(
  games: PlayerGame[],
): Record<PlayerGame["outcome"], number> {
  const counts = { won: 0, drawn: 0, lost: 0 };
  for (const { outcome } of games) counts[outcome] += 1;
  return counts;
}

/** The share of games won, from 0 to 1, or null if there are too few games. */
export function winRate(games: PlayerGame[]): number | null {
  if (games.length < MIN_GAMES_FOR_RATE) return null;
  return countOutcomes(games).won / games.length;
}

/**
 * The newest rating, and how it changed during the range. Takes games of one
 * time class, newest first: all that are loaded, and the ones in the range.
 * Null without rated games.
 */
export function ratingTrend(
  games: PlayerGame[],
  gamesInRange: PlayerGame[],
): RatingTrend | null {
  const rated = games.filter(({ isRated }) => isRated);
  const ratedInRange = gamesInRange.filter(({ isRated }) => isRated);
  const [newest] = rated;
  if (!newest) return null;

  // A game has the rating after it, so the last game before the range says
  // where the range started. Without one, the first game in the range has to do.
  const start = rated[ratedInRange.length] ?? rated.at(-1);
  const canCompare = start !== undefined && start !== newest;
  return {
    current: newest.rating,
    change: canCompare ? newest.rating - start.rating : null,
    hasEarlierGame: rated.length > ratedInRange.length,
  };
}

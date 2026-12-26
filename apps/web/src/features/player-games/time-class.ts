import {
  type PlayerGame,
  type TimeClass,
  timeClassSchema,
} from "@checkpoint-chess/chesscom/player-games";

/** The time class with the most games, or null without any games. */
export function mostPlayedTimeClass(games: PlayerGame[]): TimeClass | null {
  const [most] = timeClassSchema.options
    .map((timeClass) => ({
      timeClass,
      count: gamesOf(games, timeClass).length,
    }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);
  return most?.timeClass ?? null;
}

/**
 * The time classes to choose from, always in the same order: those with games,
 * and the one that a text such as "blitz" names if its games may still come.
 */
export function pickableTimeClasses(
  games: PlayerGame[],
  text: string | null,
  hasAllGames: boolean,
): TimeClass[] {
  return timeClassSchema.options.filter(
    (timeClass) =>
      games.some((game) => game.timeClass === timeClass) ||
      (!hasAllGames && timeClass === text),
  );
}

export function gamesOf(
  games: PlayerGame[],
  timeClass: TimeClass,
): PlayerGame[] {
  return games.filter((game) => game.timeClass === timeClass);
}

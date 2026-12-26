import {
  type PlayerGame,
  type TimeClass,
  timeClassSchema,
} from "@checkpoint-chess/chesscom/player-games";

export type TimeClassCount = { timeClass: TimeClass; count: number };

/** The time classes the player has games in, always in the same order. */
export function playedTimeClasses(games: PlayerGame[]): TimeClassCount[] {
  return timeClassSchema.options
    .map((timeClass) => ({
      timeClass,
      count: gamesOf(games, timeClass).length,
    }))
    .filter(({ count }) => count > 0);
}

/**
 * The time class that a text such as "blitz" names, if the player has games in
 * it. Otherwise the one they play most, or null without any games.
 */
export function chooseTimeClass(
  played: TimeClassCount[],
  text: string | null,
): TimeClass | null {
  const named = played.find(({ timeClass }) => timeClass === text);
  if (named) return named.timeClass;
  const [most] = played.toSorted((a, b) => b.count - a.count);
  return most?.timeClass ?? null;
}

export function gamesOf(
  games: PlayerGame[],
  timeClass: TimeClass,
): PlayerGame[] {
  return games.filter((game) => game.timeClass === timeClass);
}

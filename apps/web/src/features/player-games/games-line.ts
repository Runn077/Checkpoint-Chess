import type {
  PlayerGamesProblem,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import type { DayRange } from "./day-range";
import {
  countWords,
  openingWords,
  PROBLEM_WORDS,
  TIME_CLASS_WORDS,
} from "./game-words";
import type { OlderGames } from "./load-months";
import type { OpeningChoice } from "./openings";

type GamesLineInput = {
  count: number;
  /** Null for a player without any games. */
  timeClass: TimeClass | null;
  days: DayRange;
  /** The opening that the list is limited to, or null for all games. */
  opening: OpeningChoice | null;
  /** Whether all games of the chosen days are here. */
  rest: OlderGames;
  problem: PlayerGamesProblem | null;
};

/** The line above the list: how many games it has, and whether that is all. */
export function gamesLine({
  count,
  timeClass,
  days,
  opening,
  rest,
  problem,
}: GamesLineInput): string {
  const games = timeClass
    ? `${TIME_CLASS_WORDS[timeClass].toLowerCase()} games`
    : "games";
  const kind = opening ? `${games} ${openingWords(opening)}` : games;
  const number = count > 0 ? countWords(count) : "No";

  const hint = count > 0 ? " Select one to analyze it." : "";

  // These are about equally long, so the list stays in place when they change.
  if (rest === "loading") {
    return `Loading the rest of the last ${days} days.${hint}`;
  }
  if (rest === "failed") {
    const reason = problem ? ` ${PROBLEM_WORDS[problem]}` : "";
    return `${number} ${kind}. Older ones are missing.${reason}`;
  }
  return `${number} ${kind} in the last ${days} days.${hint}`;
}

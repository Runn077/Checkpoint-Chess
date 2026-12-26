import type {
  PlayerGamesProblem,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import type { DayRange } from "./day-range";
import { countWords, PROBLEM_WORDS, TIME_CLASS_WORDS } from "./game-words";
import type { OlderGames } from "./load-months";

type GamesLineInput = {
  count: number;
  /** Null for a player without any games. */
  timeClass: TimeClass | null;
  days: DayRange;
  /** Whether all games of the chosen days are here. */
  rest: OlderGames;
  problem: PlayerGamesProblem | null;
};

/** The line above the list: how many games it has, and whether that is all. */
export function gamesLine({
  count,
  timeClass,
  days,
  rest,
  problem,
}: GamesLineInput): string {
  const kind = timeClass
    ? `${TIME_CLASS_WORDS[timeClass].toLowerCase()} games`
    : "games";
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

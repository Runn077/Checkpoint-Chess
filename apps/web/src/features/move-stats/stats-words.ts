import type {
  MoveStats,
  MoveStatsProblem,
} from "@checkpoint-chess/lichess/move-stats";

/** With fewer games, one game more or less changes the percentages a lot. */
const MIN_RELIABLE_GAMES = 100;

const SMALLEST_SHOWN_SHARE = 0.01;

const numberFormat = new Intl.NumberFormat("en", { notation: "compact" });

const percentFormat = new Intl.NumberFormat("en", { style: "percent" });

export const PROBLEM_WORDS: Record<MoveStatsProblem, string> = {
  "missing-token": "Add a Lichess token to see how often moves are played.",
  "invalid-token": "Lichess didn't accept the token.",
  "rate-limited": "Lichess needs a short break. Wait a minute.",
  failed: "Couldn't load how often moves are played.",
};

/** A part of the games as a percentage. A rare move is never quite 0%. */
export function shareWords(share: number): string {
  return share < SMALLEST_SHOWN_SHARE
    ? `<${percentFormat.format(SMALLEST_SHOWN_SHARE)}`
    : percentFormat.format(share);
}

/** Says how many games the percentages come from. */
export function gameCountWords({ gameCount }: MoveStats): string {
  if (gameCount === 0) return "No Lichess games here at these ratings";
  const games = `${numberFormat.format(gameCount)} Lichess ${gameCount === 1 ? "game" : "games"}`;
  return gameCount < MIN_RELIABLE_GAMES
    ? `Only ${games} here, so a rough guide`
    : `How often each move is played in ${games}`;
}

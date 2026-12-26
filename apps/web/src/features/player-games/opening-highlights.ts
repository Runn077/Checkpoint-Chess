import type { OpeningResult } from "./openings";

/**
 * How many games at the player's average are added to each opening before
 * comparing them. A streak in a few games then can't beat a good result in
 * many.
 */
const AVERAGE_GAMES_ADDED = 20;

/** Two openings are the fewest that can be compared. */
export const MIN_OPENINGS_TO_COMPARE = 2;

export type OpeningHighlights = {
  best: OpeningResult;
  worst: OpeningResult;
};

/**
 * The openings that go best and worst for the player. Leaves out the ones with
 * too few games for a win rate. Null if that leaves nothing to compare, or if
 * all of them go equally well.
 */
export function openingHighlights(
  openings: OpeningResult[],
): OpeningHighlights | null {
  const counted = openings.flatMap((opening) =>
    opening.winRate === null
      ? []
      : [{ opening, won: opening.winRate * opening.gameCount }],
  );
  const average =
    sum(counted.map(({ won }) => won)) /
    sum(counted.map(({ opening }) => opening.gameCount));

  const ranked = counted
    .map(({ opening, won }) => ({
      opening,
      score:
        (won + average * AVERAGE_GAMES_ADDED) /
        (opening.gameCount + AVERAGE_GAMES_ADDED),
    }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  const worst = ranked.at(-1);
  if (!best || !worst || best.score === worst.score) return null;
  return { best: best.opening, worst: worst.opening };
}

function sum(numbers: number[]) {
  return numbers.reduce((total, number) => total + number, 0);
}

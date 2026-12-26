import { placeOf } from "./graph-shape";

/** How close to a mistake, in pixels, the pointer counts as being on it. */
const MISTAKE_REACH_PX = 10;

type Graph = {
  /** The width on the page, in pixels. */
  width: number;
  lastMoveCount: number;
  /** Where the mistakes are, as numbers of moves. */
  mistakes: number[];
};

/**
 * The position under the pointer, as its number of moves. A mistake close by
 * wins, because in a long game a single move is only a few pixels wide.
 */
export function pickMove(
  x: number,
  { width, lastMoveCount, mistakes }: Graph,
): number {
  const distanceTo = (moveCount: number) =>
    Math.abs(placeOf(moveCount, lastMoveCount) * width - x);
  const [nearestMistake] = mistakes.toSorted(
    (a, b) => distanceTo(a) - distanceTo(b),
  );
  if (
    nearestMistake !== undefined &&
    distanceTo(nearestMistake) <= MISTAKE_REACH_PX
  ) {
    return nearestMistake;
  }
  const nearest = Math.round((x / width) * lastMoveCount);
  return Math.min(Math.max(nearest, 0), lastMoveCount);
}

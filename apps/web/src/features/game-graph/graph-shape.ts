import { type Evaluation, whiteShare } from "@checkpoint-chess/chess-core";
import type { GraphPoint } from "./graph-points";

/** The size the paths are drawn in. The page stretches it to fit. */
export const VIEW_SIZE = 100;

/** How far down an evaluation is, from 0 to 1. White's lead grows upwards. */
export function heightOf(evaluation: Evaluation): number {
  return 1 - whiteShare(evaluation);
}

/** How far to the right a point is, from 0 to 1. */
export function placeOf(moveCount: number, lastMoveCount: number): number {
  return lastMoveCount === 0 ? 0 : moveCount / lastMoveCount;
}

/**
 * Outlines of the area under the points, one for each part of the game without
 * a gap. Positions Stockfish hasn't reached stay empty instead of guessed.
 */
export function analyzedParts(points: GraphPoint[]) {
  const lastMoveCount = points.length - 1;
  const parts: { x: number; y: number }[][] = [];
  let hasGap = true;
  for (const { moveCount, evaluation } of points) {
    if (!evaluation) {
      hasGap = true;
      continue;
    }
    if (hasGap) parts.push([]);
    hasGap = false;
    parts.at(-1)?.push({
      x: placeOf(moveCount, lastMoveCount) * VIEW_SIZE,
      y: heightOf(evaluation) * VIEW_SIZE,
    });
  }
  return parts.flatMap((part) => {
    const [first] = part;
    const last = part.at(-1);
    if (!first || !last) return [];
    const line = part.map(({ x, y }) => `L${x} ${y}`).join("");
    return {
      start: first.x,
      width: last.x - first.x,
      whiteArea: `M${first.x} ${VIEW_SIZE}${line}L${last.x} ${VIEW_SIZE}Z`,
    };
  });
}

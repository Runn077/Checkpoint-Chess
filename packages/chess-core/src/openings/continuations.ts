import type { PlayedMove } from "../apply-move";
import { positionKey } from "./position-key";

/** A known move in a position. */
export type Continuation = {
  san: string;
  /** How many lines of the list go on with this move. */
  lineCount: number;
};

/**
 * The known moves of every position in some lines, most usual first. Empty
 * where a line ends.
 *
 * The list doesn't say how often a move is played. The moves with the most
 * named lines after them are close to that.
 */
export function collectContinuations(
  lines: PlayedMove[][],
): Map<string, Continuation[]> {
  const counts = countLines(lines);
  return new Map(
    [...counts].map(([key, moveCounts]) => [
      key,
      [...moveCounts]
        .map(([san, lineCount]) => ({ san, lineCount }))
        .sort((a, b) => b.lineCount - a.lineCount),
    ]),
  );
}

/** For each position, how many lines continue with each move. */
function countLines(lines: PlayedMove[][]): Map<string, Map<string, number>> {
  const counts = new Map<string, Map<string, number>>();
  for (const { san, fenBefore, fenAfter } of lines.flat()) {
    const moveCounts = movesAt(counts, fenBefore);
    moveCounts.set(san, (moveCounts.get(san) ?? 0) + 1);
    movesAt(counts, fenAfter);
  }
  return counts;
}

function movesAt(
  counts: Map<string, Map<string, number>>,
  fen: string,
): Map<string, number> {
  const key = positionKey(fen);
  const moves = counts.get(key) ?? new Map<string, number>();
  counts.set(key, moves);
  return moves;
}

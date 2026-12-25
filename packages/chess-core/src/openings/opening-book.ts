import type { OpeningLine } from "./parse-openings";
import { playLines } from "./play-lines";
import { positionKey } from "./position-key";

export type OpeningBook = {
  name: string;
  /**
   * The known moves of every position in the opening, most usual first. Empty
   * where a line ends.
   */
  movesByPosition: ReadonlyMap<string, string[]>;
};

/** Collects the moves that lead to an opening and every known line after it. */
export function createOpeningBook(
  lines: OpeningLine[],
  name: string,
): OpeningBook {
  const starts = startsOf(lines, name);
  const bookLines = lines.filter(({ moves }) =>
    starts.some((start) => start.every((san, index) => san === moves[index])),
  );

  const lineCounts = countLines(bookLines);
  const movesByPosition = new Map(
    [...lineCounts].map(([key, counts]) => [key, mostUsualFirst(counts)]),
  );
  return { name, movesByPosition };
}

/**
 * The shortest way into the opening. The list also has some openings inside
 * another one, such as "Queen's Pawn Game: London System", and those count too.
 */
function startsOf(lines: OpeningLine[], name: string): string[][] {
  const shortest = new Map<string, string[]>();
  for (const line of lines) {
    if (line.name !== name && !line.name.endsWith(`: ${name}`)) continue;
    const known = shortest.get(line.name);
    if (!known || line.moves.length < known.length) {
      shortest.set(line.name, line.moves);
    }
  }
  return [...shortest.values()];
}

/** For each position, how many lines continue with each move. */
function countLines(lines: OpeningLine[]): Map<string, Map<string, number>> {
  const counts = new Map<string, Map<string, number>>();
  for (const { san, fenBefore, fenAfter } of playLines(lines).flat()) {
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

/**
 * The list doesn't say how often a move is played. The moves with the most
 * named lines after them are close to that.
 */
function mostUsualFirst(counts: Map<string, number>): string[] {
  return [...counts]
    .sort(([, countA], [, countB]) => countB - countA)
    .map(([san]) => san);
}

import { applyMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import type { OpeningLine } from "./parse-openings";

export type OpeningBook = {
  name: string;
  /**
   * The known moves of every position in the opening, most usual first. Empty
   * where a line ends.
   */
  movesByPosition: ReadonlyMap<string, string[]>;
};

/** The parts of a FEN that make a position, without its two move counters. */
const POSITION_FIELDS = 4;

/** The same for equal positions, even if the moves came in another order. */
export function positionKey(fen: string): string {
  return fen.split(" ").slice(0, POSITION_FIELDS).join(" ");
}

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
  // Lines share most of their moves, and working out a position is slow.
  const fenAfter = new Map<string, string>();

  for (const { moves } of lines) {
    let fen = STARTING_FEN;
    for (const san of moves) {
      const step = `${fen} ${san}`;
      const nextFen = fenAfter.get(step) ?? playMove(fen, san);
      // The rest of a line with a mistake in it can't be used.
      if (nextFen === null) break;
      fenAfter.set(step, nextFen);

      const moveCounts = movesAt(counts, fen);
      moveCounts.set(san, (moveCounts.get(san) ?? 0) + 1);
      movesAt(counts, nextFen);
      fen = nextFen;
    }
  }
  return counts;
}

function playMove(fen: string, san: string): string | null {
  const result = applyMove(fen, san);
  return result.ok ? result.value.fenAfter : null;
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

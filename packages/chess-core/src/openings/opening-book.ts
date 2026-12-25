import { collectContinuations } from "./continuations";
import type { OpeningLine } from "./parse-openings";
import { playLines } from "./play-lines";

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

  const continuations = collectContinuations(playLines(bookLines));
  const movesByPosition = new Map(
    [...continuations].map(([key, moves]) => [
      key,
      moves.map(({ san }) => san),
    ]),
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

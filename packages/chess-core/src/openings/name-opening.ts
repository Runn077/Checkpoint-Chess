import type { PlayedMove } from "../apply-move";
import type { OpeningLine } from "./parse-openings";
import { playLines } from "./play-lines";
import { positionKey } from "./position-key";

/** The opening's name for each position where a line of the list ends. */
export type OpeningNames = ReadonlyMap<string, string>;

/** Slow for the whole list, so do it once and away from the page. */
export function createOpeningNames(lines: OpeningLine[]): OpeningNames {
  const names = new Map<string, string>();
  for (const [index, played] of playLines(lines).entries()) {
    const line = lines[index];
    const end = played.at(-1);
    // A line with a mistake in it stops short of the position it names.
    if (!line || !end || played.length < line.moves.length) continue;
    names.set(positionKey(end.fenAfter), line.name);
  }
  return names;
}

/** Names the last known opening a game went through, or null before the first. */
export function nameOpening(
  names: OpeningNames,
  moves: Pick<PlayedMove, "fenAfter">[],
): string | null {
  const lastKnown = moves.findLast(({ fenAfter }) =>
    names.has(positionKey(fenAfter)),
  );
  return lastKnown
    ? (names.get(positionKey(lastKnown.fenAfter)) ?? null)
    : null;
}

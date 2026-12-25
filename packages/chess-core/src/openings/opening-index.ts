import type { PlayedMove } from "../apply-move";
import { type Continuation, collectContinuations } from "./continuations";
import type { OpeningLine } from "./parse-openings";
import { playLines } from "./play-lines";
import { positionKey } from "./position-key";

/** The opening's name for each position where a line of the list ends. */
export type OpeningNames = ReadonlyMap<string, string>;

/** Answers questions about a position without going through the whole list. */
export type OpeningIndex = {
  names: OpeningNames;
  /** Every position on the way through a line, with or without its own name. */
  positions: ReadonlySet<string>;
  /** The known moves of each position, most usual first. */
  continuations: ReadonlyMap<string, Continuation[]>;
};

/** Slow for the whole list, so do it once and away from the page. */
export function createOpeningIndex(lines: OpeningLine[]): OpeningIndex {
  const names = new Map<string, string>();
  const positions = new Set<string>();
  const playedLines = playLines(lines);
  for (const [index, played] of playedLines.entries()) {
    for (const { fenAfter } of played) positions.add(positionKey(fenAfter));

    const line = lines[index];
    const end = played.at(-1);
    // A line with a mistake in it stops short of the position it names.
    if (!line || !end || played.length < line.moves.length) continue;
    names.set(positionKey(end.fenAfter), line.name);
  }
  return {
    names,
    positions,
    continuations: collectContinuations(playedLines),
  };
}

/** Whether a move leads to a position from the openings list. */
export function isOpeningMove(
  { positions }: OpeningIndex,
  { fenAfter }: Pick<PlayedMove, "fenAfter">,
): boolean {
  return positions.has(positionKey(fenAfter));
}

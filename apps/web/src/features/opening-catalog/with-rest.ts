import type { OpeningGroup, RankedGroup } from "@checkpoint-chess/chess-core";

/** An opening or a variation. The game count is left out if it is unknown. */
export type ListedGroup = OpeningGroup & Partial<RankedGroup>;

/** The most played ones first, then the others in their own order. */
export function withRest(
  found: RankedGroup[],
  all: OpeningGroup[],
): ListedGroup[] {
  const foundNames = new Set(found.map(({ name }) => name));
  return [...found, ...all.filter(({ name }) => !foundNames.has(name))];
}

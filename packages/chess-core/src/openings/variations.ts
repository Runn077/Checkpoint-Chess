import { applyMove, type PlayedMove } from "../apply-move";
import type { OpeningIndex } from "./opening-index";
import { positionKey } from "./position-key";

/** A known move that leads to one or more named openings. */
export type Variation = Pick<PlayedMove, "san" | "label" | "fenAfter"> & {
  /** The opening's name right after the move, or null if it comes later. */
  name: string | null;
  /** How many lines of the openings list go through the move. */
  lineCount: number;
  /** Whether the list has moves after this one. */
  hasVariations: boolean;
};

const NAME_SEPARATOR = /: |, /;

/** The known moves in a position, most usual first. Empty outside the list. */
export function variationsAt(
  { names, continuations }: OpeningIndex,
  fen: string,
): Variation[] {
  const known = continuations.get(positionKey(fen)) ?? [];
  return known.flatMap(({ san, lineCount }) => {
    const result = applyMove(fen, san);
    if (!result.ok) return [];
    const { label, fenAfter } = result.value;
    const key = positionKey(fenAfter);
    return [
      {
        san,
        label,
        fenAfter,
        name: names.get(key) ?? null,
        lineCount,
        hasVariations: (continuations.get(key) ?? []).length > 0,
      },
    ];
  });
}

/**
 * Leaves out what a name shares with the opening it branches from, so "Italian
 * Game: Evans Gambit" becomes "Evans Gambit" inside the Italian Game.
 */
export function shortVariationName(
  name: string,
  parentName: string | null,
): string {
  const parts = name.split(NAME_SEPARATOR);
  const parentParts = parentName?.split(NAME_SEPARATOR) ?? [];
  const firstNew = parts.findIndex(
    (part, index) => part !== parentParts[index],
  );
  if (firstNew === 0) return name;
  // It is -1 when nothing is new. The last part then still says where it leads.
  return parts.slice(firstNew).join(", ");
}

import { wordsOf } from "./name-words";
import type { OpeningGroup } from "./opening-groups";

/**
 * The openings that match what someone is typing, so words can be unfinished.
 * The name of a line counts too, so "Najdorf" finds the Sicilian Defense. The
 * openings whose own name matches come first.
 */
export function searchOpenings<Group extends OpeningGroup>(
  openings: Group[],
  query: string,
): Group[] {
  const wanted = wordsOf(query);
  if (wanted.length === 0) return [];

  const byName = openings.filter(({ name }) => hasWords(name, wanted));
  const byLine = openings.filter(
    (opening) =>
      !byName.includes(opening) &&
      opening.lines.some(({ name }) => hasWords(name, wanted)),
  );
  return [...byName, ...byLine];
}

function hasWords(name: string, wanted: string[]): boolean {
  const words = wordsOf(name);
  return wanted.every((start) => words.some((word) => word.startsWith(start)));
}

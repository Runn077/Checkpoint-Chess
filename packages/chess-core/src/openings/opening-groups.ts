import type { OpeningLine } from "./parse-openings";

/** An opening or a variation: every line of the list that belongs to it. */
export type OpeningGroup = {
  /** Such as "Italian Game", or "Evans Gambit" for one of its variations. */
  name: string;
  /** The shortest way into it, in standard notation. */
  moves: string[];
  /** Never empty. */
  lines: OpeningLine[];
};

/** "Italian Game: Evans Gambit, Main Line" has the opening before the colon. */
const NAME_SEPARATOR = /: |, /;

/** What the other side does with the gambit named before it. */
const REPLY = / (Accepted|Declined)$/;

/** The openings of the list, the ones with the most lines first. */
export function groupOpenings(lines: OpeningLine[]): OpeningGroup[] {
  const firstParts = new Set(lines.map(({ name }) => partsOf(name)[0]));
  return groupBy(lines, ({ name }) => {
    const [first] = partsOf(name);
    return withoutReply(first, firstParts);
  });
}

/**
 * The variations of one opening, the ones with the most lines first. Leaves out
 * the lines that have only the opening's own name.
 */
export function groupVariations({ name, lines }: OpeningGroup): OpeningGroup[] {
  const variations = new Set(
    lines.flatMap((line) => variationPart(line.name, name) ?? []),
  );
  return groupBy(lines, (line) => {
    const variation = variationPart(line.name, name);
    return variation && withoutReply(variation, variations);
  });
}

/**
 * The first part of the name after the opening's. The Queen's Gambit has its
 * variations under "Queen's Gambit Declined" and "Accepted", so theirs start
 * with that word.
 */
function variationPart(name: string, opening: string): string | null {
  const [first, variation] = partsOf(name);
  const reply = first === opening ? null : REPLY.exec(first)?.[1];
  if (!reply) return variation ?? null;
  return variation ? `${reply}: ${variation}` : reply;
}

/** "Evans Gambit Accepted" belongs to the "Evans Gambit" if there is one. */
function withoutReply(name: string, known: ReadonlySet<string>): string {
  const base = name.replace(REPLY, "");
  return known.has(base) ? base : name;
}

function partsOf(name: string): [string, string?] {
  const [first = name, second] = name.split(NAME_SEPARATOR);
  return [first, second];
}

/** Lines whose group is null are left out. */
function groupBy(
  lines: OpeningLine[],
  nameOf: (line: OpeningLine) => string | null,
): OpeningGroup[] {
  const groups = new Map<string, OpeningGroup>();
  for (const line of lines) {
    const name = nameOf(line);
    if (name === null) continue;
    const group = groups.get(name) ?? { name, moves: line.moves, lines: [] };
    if (line.moves.length < group.moves.length) group.moves = line.moves;
    group.lines.push(line);
    groups.set(name, group);
  }
  return [...groups.values()].sort((a, b) => b.lines.length - a.lines.length);
}

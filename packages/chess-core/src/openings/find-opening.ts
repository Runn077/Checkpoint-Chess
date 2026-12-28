import type { Result } from "../result";
import { wordsOf } from "./name-words";
import type { OpeningLine } from "./parse-openings";

/**
 * Finds the full name of an opening from all or part of it, such as "Najdorf".
 * Names with the words side by side come first, then the shortest, because
 * that is the most general.
 */
export function findOpening(
  lines: OpeningLine[],
  query: string,
): Result<string> {
  const wanted = wordsOf(query);
  const notFound = {
    ok: false,
    error: `The openings list has no "${query}".`,
  } as const;
  if (wanted.length === 0) return notFound;

  const [best] = [...new Set(lines.map(({ name }) => name))]
    .map((name) => ({ name, words: wordsOf(name) }))
    .filter(({ words }) => wanted.every((word) => words.includes(word)))
    .map(({ name, words }) => ({
      name,
      wordCount: words.length,
      hasPhrase: ` ${words.join(" ")} `.includes(` ${wanted.join(" ")} `),
    }))
    .sort(
      (a, b) =>
        Number(b.hasPhrase) - Number(a.hasPhrase) || a.wordCount - b.wordCount,
    );
  return best ? { ok: true, value: best.name } : notFound;
}

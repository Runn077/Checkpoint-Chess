const ACCENTS = /\p{Diacritic}/gu;
const APOSTROPHES = /['’]/g;
const WORDS = /[a-z0-9]+/g;

/** Ignores case, accents and punctuation, so "Caro Kann" finds "Caro-Kann". */
export function wordsOf(name: string): string[] {
  const plain = name
    .normalize("NFD")
    .replace(ACCENTS, "")
    .replace(APOSTROPHES, "")
    .toLowerCase();
  return plain.match(WORDS) ?? [];
}

/** An opening's name for an address, such as "caro-kann-defense". */
export function openingSlug(name: string): string {
  return wordsOf(name).join("-");
}

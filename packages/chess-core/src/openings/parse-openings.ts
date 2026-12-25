export type OpeningLine = {
  /** Such as "Sicilian Defense: Najdorf Variation". Several lines can share it. */
  name: string;
  /** The moves in standard notation, from the starting position. */
  moves: string[];
};

const MOVE_NUMBER = /^\d+\.+$/;

/** Reads a file of the Lichess openings list: a header, then code, name and moves. */
export function parseOpenings(tsv: string): OpeningLine[] {
  const [, ...rows] = tsv.split(/\r?\n/);
  return rows.flatMap((row) => {
    const [, name, pgn] = row.split("\t");
    if (!name || !pgn) return [];
    const moves = pgn.split(" ").filter((word) => !MOVE_NUMBER.test(word));
    return [{ name, moves }];
  });
}

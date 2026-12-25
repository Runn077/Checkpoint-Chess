import { expect, it } from "vitest";
import { parseOpenings } from "./parse-openings";

it("reads names and moves, without the header, move numbers or empty rows", () => {
  const tsv =
    "eco\tname\tpgn\nC50\tItalian Game\t1. e4 e5 2. Nf3 Nc6 3. Bc4\n\n";
  expect(parseOpenings(tsv)).toEqual([
    { name: "Italian Game", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"] },
  ]);
});

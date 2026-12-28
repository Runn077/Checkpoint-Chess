import { expect, it } from "vitest";
import { usualMoves } from "./usual-moves";

const repeat = (count: number, pgn: string) =>
  Array.from({ length: count }, () => pgn);

it("follows the most common moves", () => {
  const games = [
    ...repeat(3, "1. e4 e5 2. Nf3 1-0"),
    ...repeat(2, "1. d4 d5 2. c4 0-1"),
  ];
  expect(usualMoves(games)).toEqual(["e4", "e5", "Nf3"]);
});

it("ends where too few of all games follow", () => {
  const games = ["Nc6", "Nf6", "d6", "f5", "f6"].map(
    (reply) => `1. e4 e5 2. Nf3 ${reply} *`,
  );
  expect(usualMoves(games)).toEqual(["e4", "e5", "Nf3"]);
});

it("ends after five moves of each side", () => {
  const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 *";
  expect(usualMoves([pgn])).toHaveLength(10);
});

it("finds nothing without moves", () => {
  expect(usualMoves([])).toEqual([]);
  expect(usualMoves(["*"])).toEqual([]);
});

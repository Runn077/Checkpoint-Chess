import { expect, it } from "vitest";
import { choosingSide, lineWords } from "./line-words";

it.each([
  [["e4", "e5", "Bc4"], "1.\u00a0e4 e5 2.\u00a0Bc4"],
  [["e4", "e6"], "1.\u00a0e4 e6"],
])("numbers the moves of %j", (moves, words) => {
  expect(lineWords(moves)).toBe(words);
});

it("gives an opening to the side that makes its last move", () => {
  expect(choosingSide(["e4", "e5", "Bc4"])).toBe("white");
  expect(choosingSide(["e4", "e6"])).toBe("black");
});

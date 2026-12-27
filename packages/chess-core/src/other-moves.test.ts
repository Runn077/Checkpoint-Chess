import { expect, it } from "vitest";
import { otherMoves } from "./other-moves";
import { STARTING_FEN } from "./starting-fen";

const PROMOTION_FEN = "7k/P7/8/8/8/8/8/K7 w - - 0 1";
const FORCED_FEN = "k7/8/8/8/8/8/6q1/7K w - - 0 1";

it("lists every legal move but the given one", () => {
  const moves = otherMoves(STARTING_FEN, "e2e4");
  expect(moves).toHaveLength(19);
  expect(moves).not.toContain("e2e4");
});

it("tells promotions apart", () => {
  const moves = otherMoves(PROMOTION_FEN, "a7a8q");
  expect(moves).toContain("a7a8n");
  expect(moves).not.toContain("a7a8q");
});

it("is empty when there is only one move", () => {
  expect(otherMoves(FORCED_FEN, "h1g2")).toEqual([]);
});

import { describe, expect, it } from "vitest";
import { pickMove } from "./pick-move";

/** Each move is 4 pixels wide. */
const GRAPH = { width: 400, lastMoveCount: 100, mistakes: [50, 53] };

describe("pickMove", () => {
  it.each([
    ["the nearest move", 101, 25],
    ["a mistake close by instead of the move under the pointer", 192, 50],
    ["the nearer one of two mistakes", 209, 53],
    ["the start when the pointer is before it", -5, 0],
    ["the last move when the pointer is after it", 407, 100],
  ])("picks %s", (_name, x, moveCount) => {
    expect(pickMove(x, GRAPH)).toBe(moveCount);
  });
});

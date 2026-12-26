import { describe, expect, it } from "vitest";
import { graphPoint } from "./graph-point-fixture";
import { keyMistakes } from "./key-mistakes";

describe("keyMistakes", () => {
  it("keeps mistakes and blunders only", () => {
    const points = (
      ["textbook", "mistake", "inaccuracy", "blunder", "analyzing"] as const
    ).map((rating, moveCount) => graphPoint({ rating, moveCount }));
    expect(keyMistakes(points).map(({ moveCount }) => moveCount)).toEqual([
      1, 3,
    ]);
  });
});

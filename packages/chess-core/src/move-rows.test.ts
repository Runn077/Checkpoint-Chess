import { describe, expect, it } from "vitest";
import { moveRows } from "./move-rows";

describe("moveRows", () => {
  it("has no rows before the first move", () => {
    expect(moveRows([])).toEqual([]);
  });

  it("pairs the moves and leaves Black's place open", () => {
    expect(moveRows(["e4", "e5", "Nf3"])).toEqual([
      {
        number: 1,
        white: { move: "e4", moveCount: 1 },
        black: { move: "e5", moveCount: 2 },
      },
      { number: 2, white: { move: "Nf3", moveCount: 3 }, black: null },
    ]);
  });
});

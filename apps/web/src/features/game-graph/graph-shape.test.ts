import type { Evaluation } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { graphPoint } from "./graph-point-fixture";
import { analyzedParts, heightOf } from "./graph-shape";

const EVEN: Evaluation = { kind: "score", centipawns: 0 };

function partsOf(evaluations: (Evaluation | null)[]) {
  return analyzedParts(
    evaluations.map((evaluation, moveCount) =>
      graphPoint({ moveCount, evaluation }),
    ),
  );
}

describe("heightOf", () => {
  it("puts a win for White at the top and one for Black at the bottom", () => {
    expect(heightOf({ kind: "over", winner: "white" })).toBe(0);
    expect(heightOf(EVEN)).toBe(0.5);
    expect(heightOf({ kind: "over", winner: "black" })).toBe(1);
  });
});

describe("analyzedParts", () => {
  it("draws the whole game as one part", () => {
    expect(partsOf([EVEN, EVEN, EVEN])).toEqual([
      { start: 0, width: 100, whiteArea: "M0 100L0 50L50 50L100 50L100 100Z" },
    ]);
  });

  it("leaves a gap where Stockfish hasn't been yet", () => {
    const parts = partsOf([EVEN, EVEN, null, EVEN, EVEN]);
    expect(parts).toMatchObject([
      { start: 0, width: 25 },
      { start: 75, width: 25 },
    ]);
  });

  it("draws nothing before the first analysis", () => {
    expect(partsOf([null, null])).toEqual([]);
  });
});

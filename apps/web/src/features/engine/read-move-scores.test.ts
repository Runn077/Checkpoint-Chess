import { describe, expect, it } from "vitest";
import { createMoveScoresReader } from "./read-move-scores";

function scoreLine(depth: number, move: string, score: number) {
  return `info depth ${depth} seldepth 9 multipv 1 score cp ${score} nodes 1 pv ${move} e7e5`;
}

describe("createMoveScoresReader", () => {
  it("gives the newest score of each move once the search ends", () => {
    const read = createMoveScoresReader();
    expect(read(scoreLine(1, "e2e4", 30))).toBeNull();
    read(scoreLine(1, "g2g4", 20));
    read(scoreLine(2, "g2g4", -90));
    expect(read("bestmove e2e4")).toEqual([
      { move: "e2e4", score: 30 },
      { move: "g2g4", score: -90 },
    ]);
  });
});

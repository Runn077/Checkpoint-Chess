import { describe, expect, it } from "vitest";
import { STARTING_FEN } from "../starting-fen";
import { createOpeningIndex } from "./opening-index";
import { popularMoves } from "./popular-moves";

const INDEX = createOpeningIndex([
  { name: "King's Pawn Game", moves: ["e4"] },
  { name: "King's Pawn Game: Open", moves: ["e4", "e5"] },
  { name: "Queen's Pawn Game", moves: ["d4"] },
  { name: "Grob Opening", moves: ["g4"] },
]);

function popularAtStart(gameCount: number, counts: Record<string, number>) {
  const moves = Object.entries(counts).map(([san, count]) => ({
    san,
    gameCount: count,
  }));
  return popularMoves(INDEX, STARTING_FEN, { gameCount, moves });
}

describe("popularMoves", () => {
  it("puts the most played move first, whatever the list has most of", () => {
    expect(popularAtStart(100, { e4: 30, d4: 60, g4: 10 })).toMatchObject([
      { san: "d4", share: 0.6 },
      { san: "e4", share: 0.3 },
      { san: "g4", share: 0.1 },
    ]);
  });

  it("adds a popular move that has no named opening", () => {
    expect(popularAtStart(100, { e4: 50, a3: 40 })[1]).toMatchObject({
      san: "a3",
      name: null,
      lineCount: 0,
      share: 0.4,
    });
  });

  it("leaves out a rare move, unless it has a named opening", () => {
    const sans = popularAtStart(1000, { e4: 990, a3: 1 }).map(({ san }) => san);
    expect(sans).toEqual(["e4", "d4", "g4"]);
  });

  it("ignores a move that isn't legal", () => {
    const sans = popularAtStart(10, { Ke2: 10 }).map(({ san }) => san);
    expect(sans).not.toContain("Ke2");
  });

  it("is empty without games", () => {
    expect(popularAtStart(0, {})).toEqual([]);
  });
});

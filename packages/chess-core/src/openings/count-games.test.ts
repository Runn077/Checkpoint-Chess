import { describe, expect, it, vi } from "vitest";
import { countGames } from "./count-games";
import { groupOpenings } from "./opening-groups";
import type { LookUpGames } from "./rank-by-games";

const OPENINGS = groupOpenings(
  [
    ["Carr Defense", "e4 h6"],
    ["Sicilian Defense", "e4 c5"],
    ["Bogo-Indian Defense", "d4 Nf6 c4 e6 Nf3 Bb4+"],
    ["Goldsmith Defense", "e4 h5"],
  ].map(([name = "", moves = ""]) => ({ name, moves: moves.split(" ") })),
);

const lookUp: LookUpGames = async (moves) => ({
  gameCount: 100,
  moves:
    moves.length === 1
      ? [
          { san: "h6", gameCount: 5 },
          { san: "c5", gameCount: 60 },
        ]
      : [{ san: "Bb4", gameCount: 20 }],
});

async function count(lookUpGames: LookUpGames) {
  const counted = await countGames(OPENINGS, lookUpGames);
  return counted.map(({ name, gameCount }) => [name, gameCount]);
}

describe("countGames", () => {
  it("lists the most played first, down to what nobody played", async () => {
    const lookUpSpy = vi.fn(lookUp);
    expect(await count(lookUpSpy)).toEqual([
      ["Sicilian Defense", 60],
      ["Bogo-Indian Defense", 20],
      ["Carr Defense", 5],
      ["Goldsmith Defense", 0],
    ]);
    // Three of them part at the same position.
    expect(lookUpSpy).toHaveBeenCalledTimes(2);
  });

  it("keeps what it counted when a lookup fails", async () => {
    const counted = await count(async (moves) =>
      moves.length === 1 ? lookUp(moves) : null,
    );
    expect(counted).toHaveLength(3);
  });
});

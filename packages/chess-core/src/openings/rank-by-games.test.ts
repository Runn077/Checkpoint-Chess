import { describe, expect, it, vi } from "vitest";
import { groupOpenings } from "./opening-groups";
import { type LookUpGames, rankByGames } from "./rank-by-games";

const OPENINGS = groupOpenings(
  [
    ["Bishop's Opening", "e4 e5 Bc4"],
    ["Bishop's Opening: Berlin Defense", "e4 e5 Bc4 Nf6"],
    ["Sicilian Defense", "e4 c5"],
    ["Bongcloud Attack", "e4 e5 Ke2"],
    ["Ruy Lopez", "e4 e5 Bb5+"],
  ].map(([name = "", moves = ""]) => ({ name, moves: moves.split(" ") })),
);

const GAMES: Record<string, Record<string, number>> = {
  e4: { c5: 40, e5: 60 },
  "e4 e5": { Bc4: 30, Bb5: 20, Ke2: 0, a3: 10 },
};

const lookUp: LookUpGames = async (moves) => ({
  gameCount: 100,
  moves: Object.entries(GAMES[moves.join(" ")] ?? {}).map(
    ([san, gameCount]) => ({ san, gameCount }),
  ),
});

async function rank(lookUpGames = lookUp) {
  const ranked: [string, number][] = [];
  for await (const { name, gameCount } of rankByGames(OPENINGS, lookUpGames)) {
    ranked.push([name, gameCount]);
  }
  return ranked;
}

describe("rankByGames", () => {
  it("lists the most played first and leaves out what nobody played", async () => {
    expect(await rank()).toEqual([
      ["Sicilian Defense", 40],
      ["Bishop's Opening", 30],
      ["Ruy Lopez", 20],
    ]);
  });

  it("starts where the lines part and skips what has no other opening", async () => {
    const lookUpSpy = vi.fn(lookUp);
    await rank(lookUpSpy);
    const lines = lookUpSpy.mock.calls.map(([moves]) => moves.join(" "));
    expect(new Set(lines)).toEqual(new Set(["e4", "e4 e5"]));
  });

  it("keeps what it found when a lookup fails", async () => {
    const ranked = await rank(async (moves) =>
      moves.length > 1
        ? null
        : {
            gameCount: 100,
            moves: [
              { san: "c5", gameCount: 70 },
              { san: "e5", gameCount: 30 },
            ],
          },
    );
    expect(ranked).toEqual([["Sicilian Defense", 70]]);
  });
});

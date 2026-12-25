import { describe, expect, it } from "vitest";
import { allowMistakes, pickMove } from "./move-picker";

const GOOD = { move: "e2e4", score: 40 };
const WEAK = { move: "a2a3", score: -20 };
const BLUNDER = { move: "g2g4", score: -300 };

describe("pickMove", () => {
  it.each([
    ["the first move", 0, "e2e4"],
    ["a move by its weight", 0.5, "a2a3"],
    ["the last move", 0.99, "a2a3"],
  ])("picks %s", (_name, random, move) => {
    const weighMove = ({ score }: { score: number }) =>
      score === GOOD.score ? 1 : 3;
    expect(pickMove([GOOD, WEAK], weighMove, () => random)).toBe(move);
  });

  it("never picks a move without weight", () => {
    const onlyBest = ({ score }: { score: number }, best: number) =>
      score === best ? 1 : 0;
    expect(pickMove([BLUNDER, GOOD, WEAK], onlyBest, () => 0)).toBe("e2e4");
    expect(pickMove([BLUNDER, GOOD, WEAK], onlyBest, () => 0.99)).toBe("e2e4");
  });

  it("has nothing to pick without moves", () => {
    expect(pickMove([], () => 1)).toBeNull();
  });
});

describe("allowMistakes", () => {
  it("makes bigger mistakes rarer", () => {
    const weigh = allowMistakes(100);
    const [good, weak, blunder] = [GOOD, WEAK, BLUNDER].map((candidate) =>
      weigh(candidate, GOOD.score),
    );
    expect(good).toBeGreaterThan(weak ?? 0);
    expect(weak).toBeGreaterThan(blunder ?? 0);
  });

  it("makes mistakes likelier with a higher tolerance", () => {
    expect(allowMistakes(200)(BLUNDER, GOOD.score)).toBeGreaterThan(
      allowMistakes(100)(BLUNDER, GOOD.score),
    );
  });
});

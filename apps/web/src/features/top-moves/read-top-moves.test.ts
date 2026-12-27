import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { expect, it } from "vitest";
import { readTopMoves } from "./read-top-moves";

function scored(centipawns: number, moves: string[]) {
  return { evaluation: { kind: "score", centipawns } as const, moves };
}

const BEST = {
  evaluation: { kind: "score", centipawns: 30 } as const,
  bestMove: "e2e4",
  line: ["e2e4", "e7e5", "g1f3"],
};

it("starts with the best move and what follows it", () => {
  const [first, second] = readTopMoves(STARTING_FEN, BEST, [
    scored(20, ["d2d4", "d7d5"]),
  ]);
  expect(first?.move.san).toBe("e4");
  expect(first?.followUps.map(({ san }) => san)).toEqual(["e5", "Nf3"]);
  expect(second?.move.san).toBe("d4");
  expect(second?.evaluation).toEqual({ kind: "score", centipawns: 20 });
});

it("never scores another move above the best one", () => {
  const [, second] = readTopMoves(STARTING_FEN, BEST, [scored(45, ["d2d4"])]);
  expect(second?.evaluation).toEqual(BEST.evaluation);
});

it("leaves out a move that isn't legal", () => {
  const moves = readTopMoves(STARTING_FEN, BEST, [scored(10, ["e2e5"])]);
  expect(moves).toHaveLength(1);
});

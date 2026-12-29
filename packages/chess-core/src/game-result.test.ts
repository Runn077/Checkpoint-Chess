import { describe, expect, it } from "vitest";
import { gameResult } from "./game-result";
import { playMoves } from "./play-moves";
import { STARTING_FEN } from "./starting-fen";

const KNIGHTS_OUT_AND_BACK = ["Nf3", "Nf6", "Ng1", "Ng8"];

function resultAfter(...moves: string[]) {
  const played = playMoves(STARTING_FEN, moves);
  expect(played).toHaveLength(moves.length);
  return gameResult(played);
}

describe("gameResult", () => {
  it("has none while the game goes on", () => {
    expect(gameResult([])).toBeNull();
    expect(resultAfter("e4", "e5")).toBeNull();
  });

  it("names the side that gave checkmate", () => {
    expect(resultAfter("f3", "e5", "g4", "Qh4#")).toEqual({
      winner: "black",
      reason: "checkmate",
    });
  });

  it("is a draw when a position comes up for the third time", () => {
    expect(resultAfter(...KNIGHTS_OUT_AND_BACK)).toBeNull();
    expect(
      resultAfter(...KNIGHTS_OUT_AND_BACK, ...KNIGHTS_OUT_AND_BACK),
    ).toEqual({ winner: null, reason: "repetition" });
  });

  it.each([
    ["stalemate", "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"],
    ["tooFewPieces", "7k/8/6K1/8/8/8/8/8 b - - 0 1"],
    ["fiftyMoves", "7k/8/8/8/8/8/R7/K7 b - - 100 90"],
  ])("knows a draw by %s", (reason, fenAfter) => {
    expect(gameResult([{ fenAfter }])).toEqual({ winner: null, reason });
  });
});

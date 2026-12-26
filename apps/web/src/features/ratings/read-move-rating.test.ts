import {
  applyMove,
  type PlayedMove,
  type PositionAnalysis,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { type MoveFindings, readMoveRating } from "./read-move-rating";

function play(fen: string, san: string): PlayedMove {
  const move = applyMove(fen, san);
  if (!move.ok) throw new Error(move.error);
  return move.value;
}

const EVEN: PositionAnalysis = {
  evaluation: { kind: "score", centipawns: 0 },
  bestMove: "e2e4",
};

const FINDINGS: MoveFindings = {
  before: EVEN,
  after: EVEN.evaluation,
  hasFailed: false,
  openings: { ok: false, error: "Not loaded" },
};

const MOVE = play(STARTING_FEN, "e4");

describe("readMoveRating", () => {
  it("rates a move, also when the openings list didn't load", () => {
    expect(readMoveRating(MOVE, FINDINGS)).toBe("best");
  });

  it.each<[string, Partial<MoveFindings>]>([
    ["the position before it", { before: undefined }],
    ["the position after it", { after: undefined }],
    ["the openings list", { openings: null }],
  ])("waits for %s", (_name, missing) => {
    expect(readMoveRating(MOVE, { ...FINDINGS, ...missing })).toBe("analyzing");
  });

  it("gives no rating when Stockfish failed", () => {
    expect(readMoveRating(MOVE, { ...FINDINGS, hasFailed: true })).toBe(
      "unrated",
    );
  });

  it("gives no rating to a move after a draw", () => {
    const move = play("4k3/8/8/8/8/8/8/4K3 w - - 0 1", "Kd2");
    expect(readMoveRating(move, { ...FINDINGS, before: undefined })).toBe(
      "unrated",
    );
  });
});

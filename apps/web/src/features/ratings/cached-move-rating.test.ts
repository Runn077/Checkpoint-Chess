import {
  applyMove,
  type Evaluation,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { cachedMoveRating } from "./cached-move-rating";
import type { MoveFindings } from "./read-move-rating";

const EVEN: Evaluation = { kind: "score", centipawns: 0 };

describe("cachedMoveRating", () => {
  it("rates a move again when Stockfish has found more", () => {
    const move = applyMove(STARTING_FEN, "e4");
    if (!move.ok) throw new Error(move.error);
    const findings: MoveFindings = {
      before: { evaluation: EVEN, bestMove: "e2e4" },
      after: undefined,
      hasFailed: false,
      openings: { ok: false, error: "Not loaded" },
    };
    expect(cachedMoveRating(move.value, findings)).toBe("analyzing");

    const complete = { ...findings, after: EVEN };
    expect(cachedMoveRating(move.value, complete)).toBe("best");
    expect(cachedMoveRating(move.value, { ...complete })).toBe("best");
  });
});

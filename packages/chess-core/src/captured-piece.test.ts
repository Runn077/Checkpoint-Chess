import { describe, expect, it } from "vitest";
import { capturedPiece } from "./captured-piece";
import { STARTING_FEN } from "./starting-fen";

const CAPTURE_FEN = "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1";
const EN_PASSANT_FEN = "4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1";
const PROMOTION_CAPTURE_FEN = "1r5k/P7/8/8/8/8/8/K7 w - - 0 1";

describe("capturedPiece", () => {
  it.each([
    ["a capture", CAPTURE_FEN, "exd5", { square: "d5", piece: "bP" }],
    ["en passant", EN_PASSANT_FEN, "dxe3", { square: "e4", piece: "wP" }],
    [
      "a capture that promotes",
      PROMOTION_CAPTURE_FEN,
      "axb8=Q+",
      { square: "b8", piece: "bR" },
    ],
  ])("finds the piece taken by %s", (_name, fenBefore, san, expected) => {
    expect(capturedPiece({ fenBefore, san })).toEqual(expected);
  });

  it("finds nothing when a move takes nothing", () => {
    expect(capturedPiece({ fenBefore: STARTING_FEN, san: "e4" })).toBeNull();
  });
});

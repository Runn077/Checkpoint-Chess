import { describe, expect, it } from "vitest";
import { legalTargets } from "./legal-targets";
import { STARTING_FEN } from "./starting-fen";

const CAPTURE_FEN = "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1";
const EN_PASSANT_FEN = "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1";
const PINNED_KNIGHT_FEN = "4r2k/8/8/8/8/8/4N3/4K3 w - - 0 1";
const PROMOTION_FEN = "7k/P7/8/8/8/8/8/K7 w - - 0 1";

describe("legalTargets", () => {
  it.each([
    ["lists every square a piece can reach", STARTING_FEN, "e2", ["e3", "e4"]],
    ["lists a promotion square once", PROMOTION_FEN, "a7", ["a8"]],
    ["is empty for a blocked piece", STARTING_FEN, "a1", []],
    ["is empty for a pinned piece", PINNED_KNIGHT_FEN, "e2", []],
    ["is empty for the side not to move", STARTING_FEN, "e7", []],
    ["is empty for an empty square", STARTING_FEN, "e4", []],
  ])("%s", (_name, fen, from, expected) => {
    const squares = legalTargets(fen, from).map(({ square }) => square);
    expect(squares.sort()).toEqual(expected);
  });

  it.each([
    ["a capture", CAPTURE_FEN, "e4", "d5"],
    ["en passant", EN_PASSANT_FEN, "e5", "d6"],
  ])("tells %s apart from a quiet move", (_name, fen, from, captureSquare) => {
    const captures = legalTargets(fen, from).filter((t) => t.isCapture);
    expect(captures).toEqual([{ square: captureSquare, isCapture: true }]);
  });
});

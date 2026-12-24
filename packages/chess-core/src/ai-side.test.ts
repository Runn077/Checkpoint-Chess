import { describe, expect, it } from "vitest";
import { isAiTurn, isGameOver } from "./ai-side";
import { STARTING_FEN } from "./starting-fen";

const BLACK_TO_MOVE_FEN =
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const CHECKMATE_FEN =
  "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
const BARE_KINGS_FEN = "7k/8/8/8/8/8/8/K7 w - - 0 1";

describe("isAiTurn", () => {
  it.each([
    ["white", true, false],
    ["black", false, true],
    ["both", true, true],
    ["none", false, false],
  ] as const)("follows the turn when the AI plays %s", (side, white, black) => {
    expect(isAiTurn(STARTING_FEN, side)).toBe(white);
    expect(isAiTurn(BLACK_TO_MOVE_FEN, side)).toBe(black);
  });

  it.each([
    ["checkmate", CHECKMATE_FEN],
    ["a draw", BARE_KINGS_FEN],
  ])("is false after %s", (_name, fen) => {
    expect(isAiTurn(fen, "both")).toBe(false);
    expect(isGameOver(fen)).toBe(true);
  });
});

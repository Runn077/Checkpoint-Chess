import { applyMove } from "@chess-chat/chess-core";
import { describe, expect, it } from "vitest";
import { parseBestMove } from "./uci";

const CASTLING_FEN = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
const PROMOTION_FEN = "7k/P7/8/8/8/8/8/K7 w - - 0 1";

describe("parseBestMove", () => {
  it.each([
    ["a move", "bestmove e2e4 ponder e7e5", "e2e4"],
    ["a promotion", "bestmove a7a8n", "a7a8n"],
    ["a progress line", "info depth 1 score cp 20 pv e2e4", null],
    ["a finished game", "bestmove (none)", null],
  ])("reads %s", (_name, line, move) => {
    expect(parseBestMove(line)).toBe(move);
  });

  it.each([
    ["castling", CASTLING_FEN, "bestmove e1g1", "O-O"],
    ["a promotion", PROMOTION_FEN, "bestmove a7a8n", "a8=N"],
  ])("gives %s in a form the rules accept", (_name, fen, line, san) => {
    expect(applyMove(fen, parseBestMove(line) ?? "")).toMatchObject({
      ok: true,
      value: { san },
    });
  });
});

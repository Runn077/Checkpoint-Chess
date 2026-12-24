import { describe, expect, it } from "vitest";
import { applyMove } from "./apply-move";
import { STARTING_FEN } from "./starting-fen";

const BLACK_TO_MOVE_FEN =
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const CASTLING_FEN = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
const PINNED_KNIGHT_FEN = "4r2k/8/8/8/8/8/4N3/4K3 w - - 0 1";
const EN_PASSANT_FEN = "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1";
const PROMOTION_FEN = "7k/P7/8/8/8/8/8/K7 w - - 0 1";
const CHECKMATE_FEN =
  "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";

describe("applyMove", () => {
  it("plays a legal move and passes the turn", () => {
    expect(applyMove(STARTING_FEN, { from: "e2", to: "e4" })).toMatchObject({
      ok: true,
      value: {
        fenAfter: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
      },
    });
  });

  it("moves the rook when castling", () => {
    expect(applyMove(CASTLING_FEN, { from: "e1", to: "g1" })).toMatchObject({
      ok: true,
      value: { fenAfter: "r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1" },
    });
  });

  it("removes the captured pawn in en passant", () => {
    expect(applyMove(EN_PASSANT_FEN, { from: "e5", to: "d6" })).toMatchObject({
      ok: true,
      value: { fenAfter: "4k3/8/3P4/8/8/8/8/4K3 b - - 0 1" },
    });
  });

  it("promotes to a queen by default", () => {
    expect(applyMove(PROMOTION_FEN, { from: "a7", to: "a8" })).toMatchObject({
      ok: true,
      value: { fenAfter: "Q6k/8/8/8/8/8/8/K7 b - - 0 1" },
    });
  });

  it("promotes to the chosen piece", () => {
    const move = { from: "a7", to: "a8", promotion: "n" } as const;
    expect(applyMove(PROMOTION_FEN, move)).toMatchObject({
      ok: true,
      value: { fenAfter: "N6k/8/8/8/8/8/8/K7 b - - 0 1" },
    });
  });

  it("accepts standard notation and describes the move", () => {
    expect(applyMove(STARTING_FEN, "Nf3")).toEqual({
      ok: true,
      value: {
        from: "g1",
        to: "f3",
        san: "Nf3",
        label: "1. Nf3",
        fenBefore: STARTING_FEN,
        fenAfter: "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1",
      },
    });
  });

  it("labels Black's moves with three dots", () => {
    expect(applyMove(BLACK_TO_MOVE_FEN, "e5")).toMatchObject({
      value: { label: "1... e5" },
    });
  });

  it.each([
    ["an illegal move", "Nf6"],
    ["text that isn't a move", "castle"],
    ["passing the turn", "--"],
  ])("rejects %s in standard notation", (_name, move) => {
    expect(applyMove(STARTING_FEN, move)).toEqual({
      ok: false,
      error: `${move} is not legal in this position.`,
    });
  });

  it.each([
    ["a move the piece can't make", STARTING_FEN, "e2", "e5"],
    ["a move by the side not to move", STARTING_FEN, "e7", "e5"],
    ["a move from an empty square", STARTING_FEN, "e4", "e5"],
    ["a move to the same square", STARTING_FEN, "e2", "e2"],
    ["a move that leaves the king in check", PINNED_KNIGHT_FEN, "e2", "c3"],
    ["any move after checkmate", CHECKMATE_FEN, "e2", "e3"],
  ])("rejects %s", (_name, fen, from, to) => {
    expect(applyMove(fen, { from, to })).toEqual({
      ok: false,
      error: `${from} to ${to} is not legal in this position.`,
    });
  });
});

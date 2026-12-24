import { describe, expect, it } from "vitest";
import { describePosition } from "./describe-position";
import { STARTING_FEN } from "./starting-fen";

const CHECK_FEN = "4k3/8/8/8/8/8/4r3/4K3 w - - 0 1";
const CHECKMATE_FEN =
  "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
const STALEMATE_FEN = "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1";
const BARE_KINGS_FEN = "4k3/8/8/8/8/8/8/4K3 w - - 0 1";

describe("describePosition", () => {
  it.each([
    ["the start of a game", STARTING_FEN, "White", "in progress"],
    ["a check", CHECK_FEN, "White", "check"],
    ["a checkmate", CHECKMATE_FEN, "White", "checkmate"],
    ["a stalemate", STALEMATE_FEN, "Black", "stalemate"],
    ["too few pieces to win", BARE_KINGS_FEN, "White", "draw"],
  ])("recognizes %s", (_name, fen, turn, status) => {
    expect(describePosition(fen)).toMatchObject({
      ok: true,
      value: { turn, status },
    });
  });

  it("lists the legal moves in standard notation", () => {
    expect(describePosition(CHECK_FEN)).toMatchObject({
      value: { legalMoves: expect.arrayContaining(["Kxe2", "Kd1", "Kf1"]) },
    });
  });

  it("rejects an invalid position", () => {
    expect(describePosition("not a position")).toMatchObject({ ok: false });
  });
});

import { describe, expect, it } from "vitest";
import { type MoveTraits, moveTraits } from "./move-traits";
import { STARTING_FEN } from "./starting-fen";

const GREEK_GIFT_FEN =
  "rnbq1rk1/pppnbppp/4p3/3pP3/3P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1";
const ROOK_TRADE_FEN = "3r1rk1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1";
const FREE_ROOK_FEN = "3r4/5ppk/8/8/8/8/5PPP/3R2K1 w - - 0 1";
const DEFENDED_SQUARE_FEN = "4k3/8/8/3p4/8/4P3/8/4K1N1 w - - 0 1";
const CASTLING_FEN = "3r1rk1/8/8/8/8/8/5PPP/4K2R w K - 0 1";
const GUARD_FEN = "4k3/8/8/8/R7/8/8/6K1 w - - 0 1";
/** Black's pawn attacks the knight. */
const THREAT_FEN = "4k3/8/8/8/6p1/5N2/P7/4K3 w - - 0 1";
const PROMOTION_FEN = "1r5k/P7/8/8/8/8/8/K7 w - - 0 1";

describe("moveTraits", () => {
  it.each<[string, string, string, Partial<MoveTraits>]>([
    [
      "a bishop sacrifice with check",
      GREEK_GIFT_FEN,
      "d3h7",
      { check: 1, sacrifice: 1, trade: 0, quiet: 0 },
    ],
    [
      "a trade of rooks",
      ROOK_TRADE_FEN,
      "d1d8",
      { check: 0, sacrifice: 0, trade: 1, quiet: 0 },
    ],
    [
      "a free capture",
      FREE_ROOK_FEN,
      "d1d8",
      { sacrifice: 0, trade: 0, quiet: 0 },
    ],
    ["a pawn offer", DEFENDED_SQUARE_FEN, "e3e4", { sacrifice: 1, quiet: 1 }],
    [
      "a promotion that can be taken",
      PROMOTION_FEN,
      "a7a8q",
      { sacrifice: 1, quiet: 1 },
    ],
    [
      "a first move",
      STARTING_FEN,
      "g1f3",
      { check: 0, sacrifice: 0, trade: 0, quiet: 1, kingDanger: 0 },
    ],
  ])("describes %s", (_name, fen, move, traits) => {
    expect(moveTraits(fen, move)).toMatchObject(traits);
  });

  it("sees a move toward the opponent's king", () => {
    expect(moveTraits(ROOK_TRADE_FEN, "e1e7").kingAttack).toBeGreaterThan(0);
  });

  it("sees castling make the king safer", () => {
    expect(moveTraits(CASTLING_FEN, "e1g1")).toMatchObject({ castle: 1 });
    expect(moveTraits(CASTLING_FEN, "e1g1").kingDanger).toBeLessThan(0);
  });

  it("doesn't take a king in the middle for a guarded one", () => {
    expect(moveTraits(GREEK_GIFT_FEN, "e1e2")).toMatchObject({
      castle: 0,
      kingCover: 0,
    });
  });

  it("sees a piece come back to guard its king", () => {
    expect(moveTraits(GUARD_FEN, "a4f4").kingCover).toBeGreaterThan(0);
  });

  it("sees whether a threat is stopped", () => {
    expect(moveTraits(THREAT_FEN, "a2a3").exposed).toBe(3);
    expect(moveTraits(THREAT_FEN, "f3d2").exposed).toBe(0);
  });
});

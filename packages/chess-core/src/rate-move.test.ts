import { describe, expect, it } from "vitest";
import { applyMove } from "./apply-move";
import { type Evaluation, finalEvaluation } from "./evaluation";
import { rateMove } from "./rate-move";
import { STARTING_FEN } from "./starting-fen";

const BLACK_TO_MOVE_FEN = STARTING_FEN.replace(" w ", " b ");
/** Both rooks can give checkmate on the last rank. */
const TWO_MATES_FEN = "6k1/5ppp/8/8/8/8/8/R3R1K1 w - - 0 1";
const PROMOTION_FEN = "8/P6k/8/8/8/8/8/K7 w - - 0 1";
/** White is a queen up, and Qf7 is stalemate. */
const STALEMATE_TRAP_FEN = "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1";
/** The king has one legal move, to h2. */
const FORCED_FEN = "k7/8/8/8/8/6r1/8/r6K w - - 0 1";

const WHITE_MATES: Evaluation = { kind: "mate", winner: "white", moves: 3 };
const BLACK_MATES: Evaluation = { kind: "mate", winner: "black", moves: 3 };

function pawns(lead: number): Evaluation {
  return { kind: "score", centipawns: lead * 100 };
}

type Example = {
  fen?: string;
  san?: string;
  bestMove?: string;
  before?: Evaluation;
  after?: Evaluation;
  isOpeningMove?: boolean;
};

/** Rates 1. a3 when 1. e4 was best, unless the example says otherwise. */
function rate({
  fen = STARTING_FEN,
  san = "a3",
  bestMove = "e2e4",
  before = pawns(0),
  after = pawns(0),
  isOpeningMove = false,
}: Example) {
  const move = applyMove(fen, san);
  if (!move.ok) throw new Error(move.error);
  return rateMove({
    move: move.value,
    before: { evaluation: before, bestMove },
    after: finalEvaluation(move.value.fenAfter) ?? after,
    isOpeningMove,
  });
}

describe("rateMove", () => {
  it.each([
    [0.5, "good"],
    [0, "good"],
    [-0.4, "good"],
    [-0.7, "inaccuracy"],
    [-1.3, "mistake"],
    [-2, "blunder"],
  ])("rates White going from even to %f pawns as %s", (lead, rating) => {
    expect(rate({ after: pawns(lead) })).toBe(rating);
  });

  it("rates Black from Black's side", () => {
    const black = { fen: BLACK_TO_MOVE_FEN, san: "a6", bestMove: "e7e5" };
    expect(rate({ ...black, after: pawns(2) })).toBe("blunder");
    expect(rate({ ...black, after: pawns(-2) })).toBe("good");
  });

  it("is easier on a slip when the game is already decided", () => {
    expect(rate({ before: pawns(12), after: pawns(9) })).toBe("good");
    expect(rate({ before: pawns(-9), after: BLACK_MATES })).toBe("good");
  });

  it("knows the best move, even if the next search likes it less", () => {
    expect(rate({ san: "e4", after: pawns(-2) })).toBe("best");
  });

  it("tells promotions apart", () => {
    const promotion = { fen: PROMOTION_FEN, bestMove: "a7a8q" };
    expect(rate({ ...promotion, san: "a8=Q" })).toBe("best");
    expect(rate({ ...promotion, san: "a8=R" })).toBe("good");
  });

  it("counts every checkmate as best", () => {
    const mate = { fen: TWO_MATES_FEN, bestMove: "a1a8", before: WHITE_MATES };
    expect(rate({ ...mate, san: "Re8#" })).toBe("best");
  });

  it("counts the only legal move as best, however bad things are", () => {
    const forced = { fen: FORCED_FEN, san: "Kh2", bestMove: "h1h2" };
    expect(rate({ ...forced, before: pawns(-5), after: BLACK_MATES })).toBe(
      "best",
    );
  });

  it("handles checkmates that a move allows, misses or keeps", () => {
    expect(rate({ after: BLACK_MATES })).toBe("blunder");
    expect(rate({ before: WHITE_MATES, after: pawns(1) })).toBe("blunder");
    expect(rate({ before: WHITE_MATES, after: WHITE_MATES })).toBe("good");
  });

  it("calls a stalemate from a won position a blunder", () => {
    const stalemate = { fen: STALEMATE_TRAP_FEN, san: "Qf7" };
    expect(rate({ ...stalemate, bestMove: "f1f8", before: WHITE_MATES })).toBe(
      "blunder",
    );
  });

  it("calls a known opening move textbook unless it's a blunder", () => {
    const known = { isOpeningMove: true };
    expect(rate({ ...known, san: "e4" })).toBe("textbook");
    expect(rate({ ...known, after: pawns(-0.7) })).toBe("textbook");
    expect(rate({ ...known, after: pawns(-1.3) })).toBe("textbook");
    expect(rate({ ...known, after: BLACK_MATES })).toBe("blunder");
  });
});

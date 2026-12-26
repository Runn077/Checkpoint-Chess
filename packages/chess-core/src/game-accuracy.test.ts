import { describe, expect, it } from "vitest";
import { applyMove } from "./apply-move";
import type { Evaluation } from "./evaluation";
import { gameAccuracy } from "./game-accuracy";
import type { AnalyzedMove } from "./move-loss";
import { STARTING_FEN } from "./starting-fen";

/** Legal in the starting position, but never played below. */
const OTHER_MOVE = "a2a4";
/** Both sides move a knight out and back, for as long as needed. */
const SHUFFLE = ["Nf3", "Nf6", "Ng1", "Ng8"];

const EVEN: Evaluation = { kind: "score", centipawns: 0 };
const WHITE_MATES: Evaluation = { kind: "mate", winner: "white", moves: 3 };
const BLACK_MATES: Evaluation = { kind: "mate", winner: "black", moves: 3 };

function pawns(lead: number): Evaluation {
  return { kind: "score", centipawns: lead * 100 };
}

/** A game that starts even and has these evaluations after its moves. */
function game(evaluations: Evaluation[]): AnalyzedMove[] {
  let fen = STARTING_FEN;
  let evaluation = EVEN;
  return evaluations.map((after, index) => {
    const move = applyMove(fen, SHUFFLE[index % SHUFFLE.length] ?? "");
    if (!move.ok) throw new Error(move.error);
    const before = { evaluation, bestMove: OTHER_MOVE };
    fen = move.value.fenAfter;
    evaluation = after;
    return { move: move.value, before, after };
  });
}

function evenGame(moveCount: number): Evaluation[] {
  return Array.from({ length: moveCount }, () => EVEN);
}

describe("gameAccuracy", () => {
  it("has no score for a side that hasn't moved", () => {
    expect(gameAccuracy([])).toEqual({ white: null, black: null });
    expect(gameAccuracy(game([EVEN])).black).toBeNull();
  });

  it("is 100 when no move gives anything away", () => {
    const { white, black } = gameAccuracy(game(evenGame(20)));
    expect(white).toBeCloseTo(100, 1);
    expect(black).toBeCloseTo(100, 1);
  });

  it("follows the published curve for one move", () => {
    // From 50% to 40%. The curve gives 63.6, and engine doubt adds 1.
    const tenPercentWorse = pawns(-1.1012);
    const { white } = gameAccuracy(game([tenPercentWorse]));
    expect(white).toBeCloseTo(64.6, 1);
  });

  it("lowers only the side that made the mistake", () => {
    const afterBlackBlunder = [EVEN, pawns(5), pawns(5), pawns(5)];
    const { white, black } = gameAccuracy(game(afterBlackBlunder));
    expect(white).toBeCloseTo(100, 1);
    expect(black).toBeLessThan(80);
  });

  it("doesn't reward a move for the engine changing its mind", () => {
    const { white } = gameAccuracy(game([pawns(3)]));
    expect(white).toBe(100);
  });

  it("counts the engine's own move as perfect", () => {
    const [first] = game([pawns(-2)]);
    if (!first) throw new Error("A move is missing.");
    const before = { ...first.before, bestMove: "g1f3" };
    expect(gameAccuracy([{ ...first, before }]).white).toBeCloseTo(100, 1);
  });

  it("doesn't let many easy moves hide a blunder", () => {
    const calm = evenGame(40);
    const { white } = gameAccuracy(game([...calm, pawns(-8), pawns(-8)]));
    // A plain average of the moves would be about 96.
    expect(white).toBeLessThan(85);
  });

  it("stays above 0 after throwing away a won game", () => {
    const { white } = gameAccuracy(
      game([WHITE_MATES, WHITE_MATES, BLACK_MATES, BLACK_MATES]),
    );
    expect(white).toBeGreaterThan(0);
    expect(white).toBeLessThan(50);
  });
});

import { describe, expect, it } from "vitest";
import {
  type EngineScore,
  type Evaluation,
  evaluationFromScore,
  finalEvaluation,
  noBetterThan,
  whiteShare,
  winChance,
} from "./evaluation";
import { STARTING_FEN } from "./starting-fen";

const BLACK_TO_MOVE_FEN = STARTING_FEN.replace(" w ", " b ");
const WHITE_CHECKMATED_FEN =
  "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
const BLACK_CHECKMATED_FEN = "R5k1/5ppp/8/8/8/8/8/4K3 b - - 0 1";
const STALEMATE_FEN = "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1";

describe("finalEvaluation", () => {
  it.each([
    ["White being checkmated", WHITE_CHECKMATED_FEN, "black"],
    ["Black being checkmated", BLACK_CHECKMATED_FEN, "white"],
    ["a stalemate", STALEMATE_FEN, null],
  ])("gives the winner after %s", (_name, fen, winner) => {
    expect(finalEvaluation(fen)).toEqual({ kind: "over", winner });
  });

  it("is null while the game can go on", () => {
    expect(finalEvaluation(STARTING_FEN)).toBeNull();
  });
});

describe("evaluationFromScore", () => {
  const ahead: EngineScore = { unit: "centipawns", amount: 40 };
  const gettingMated: EngineScore = { unit: "mate", amount: -2 };

  it.each([
    ["White", STARTING_FEN, 40, "black"],
    ["Black", BLACK_TO_MOVE_FEN, -40, "white"],
  ])("reads scores for %s to move", (_name, fen, centipawns, winner) => {
    expect(evaluationFromScore(fen, ahead)).toEqual({
      kind: "score",
      centipawns,
    });
    expect(evaluationFromScore(fen, gettingMated)).toEqual({
      kind: "mate",
      winner,
      moves: 2,
    });
  });
});

describe("noBetterThan", () => {
  const LOW: Evaluation = { kind: "score", centipawns: 10 };
  const HIGH: Evaluation = { kind: "score", centipawns: 40 };
  const FAST: Evaluation = { kind: "mate", winner: "white", moves: 2 };
  const SLOW: Evaluation = { kind: "mate", winner: "white", moves: 5 };

  it.each<[string, string, Evaluation, Evaluation, Evaluation]>([
    ["keeps a worse move for White", STARTING_FEN, HIGH, LOW, LOW],
    ["caps a better move for White", STARTING_FEN, LOW, HIGH, LOW],
    ["keeps a worse move for Black", BLACK_TO_MOVE_FEN, LOW, HIGH, HIGH],
    ["caps a better move for Black", BLACK_TO_MOVE_FEN, HIGH, LOW, HIGH],
    ["caps a checkmate", STARTING_FEN, HIGH, SLOW, HIGH],
    ["caps a faster checkmate", STARTING_FEN, SLOW, FAST, SLOW],
    ["keeps a slower checkmate", STARTING_FEN, FAST, SLOW, SLOW],
  ])("%s", (_name, fen, best, evaluation, expected) => {
    expect(noBetterThan(fen, best, evaluation)).toEqual(expected);
  });
});

describe("whiteShare", () => {
  it("grows from a win for Black to a win for White", () => {
    const fromBlackWin: Evaluation[] = [
      { kind: "mate", winner: "black", moves: 1 },
      { kind: "score", centipawns: -300 },
      { kind: "over", winner: null },
      { kind: "score", centipawns: 300 },
      { kind: "over", winner: "white" },
    ];
    const shares = fromBlackWin.map(whiteShare);
    expect(shares).toEqual(shares.toSorted((a, b) => a - b));
    expect(shares.at(0)).toBe(0);
    expect(shares.at(2)).toBe(0.5);
    expect(shares.at(-1)).toBe(1);
  });

  it("is half when the score is even", () => {
    expect(whiteShare({ kind: "score", centipawns: 0 })).toBe(0.5);
  });
});

it("gives each side its own part of the chance to win", () => {
  const evaluation: Evaluation = { kind: "score", centipawns: 120 };
  expect(winChance(evaluation, "white")).toBeCloseTo(0.61);
  expect(winChance(evaluation, "black")).toBeCloseTo(0.39);
});

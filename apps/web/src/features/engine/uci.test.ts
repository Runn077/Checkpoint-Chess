import { applyMove, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import {
  analyzeCommands,
  compareMovesCommands,
  parseBestMove,
  parseRatingLimits,
  parseScore,
  parseScoredLine,
  parseScoredMove,
  scoreMovesCommands,
  searchCommands,
} from "./uci";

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

describe("searchCommands", () => {
  it.each([
    [
      "limits the rating",
      1500,
      [
        "setoption name UCI_LimitStrength value true",
        "setoption name UCI_Elo value 1500",
      ],
    ],
    [
      "lifts an earlier limit for full strength",
      null,
      ["setoption name UCI_LimitStrength value false"],
    ],
  ])("%s before it searches", (_name, rating, ratingCommands) => {
    expect(searchCommands({ fen: STARTING_FEN, rating, thinkMs: 50 })).toEqual([
      ...ratingCommands,
      "setoption name MultiPV value 1",
      `position fen ${STARTING_FEN}`,
      "go movetime 50",
    ]);
  });
});

describe("analyzeCommands", () => {
  it("asks for a fixed amount of work at full strength, without earlier searches", () => {
    expect(analyzeCommands({ fen: STARTING_FEN, nodes: 5_000 })).toEqual([
      "setoption name UCI_LimitStrength value false",
      "setoption name MultiPV value 1",
      "setoption name Clear Hash",
      `position fen ${STARTING_FEN}`,
      "go nodes 5000",
    ]);
  });
});

describe("scoreMovesCommands", () => {
  it("asks for every move at full strength, without earlier searches", () => {
    const commands = scoreMovesCommands({ fen: STARTING_FEN, thinkMs: 50 });
    expect(commands).toEqual([
      "setoption name UCI_LimitStrength value false",
      "setoption name MultiPV value 218",
      "setoption name Clear Hash",
      `position fen ${STARTING_FEN}`,
      "go movetime 50",
    ]);
  });
});

describe("compareMovesCommands", () => {
  it("asks for the best few of the given moves at full strength", () => {
    const moves = ["e2e4", "d2d4", "c2c4"];
    expect(
      compareMovesCommands({ fen: STARTING_FEN, thinkMs: 50, moves, count: 2 }),
    ).toEqual([
      "setoption name UCI_LimitStrength value false",
      "setoption name MultiPV value 2",
      `position fen ${STARTING_FEN}`,
      "go movetime 50 searchmoves e2e4 d2d4 c2c4",
    ]);
  });
});

describe("parseScoredLine", () => {
  it("reads the rank, the score and every move", () => {
    const line =
      "info depth 9 seldepth 12 multipv 2 score cp -8 nodes 9 time 5 pv a7a8q h7h5";
    expect(parseScoredLine(line)).toEqual({
      rank: 2,
      score: { unit: "centipawns", amount: -8 },
      moves: ["a7a8q", "h7h5"],
    });
  });

  it.each([
    "info depth 9 multipv 2 score cp -8 upperbound nodes 9 pv e2e4",
    "info depth 3 currmove e2e4 currmovenumber 1",
    "bestmove e2e4",
  ])("ignores %s", (line) => {
    expect(parseScoredLine(line)).toBeNull();
  });
});

describe("parseScoredMove", () => {
  function scoreLine(score: string) {
    return `info depth 3 seldepth 5 multipv 2 score ${score} nodes 9 time 5 pv a7a8q h7h5`;
  }

  it("reads the move, its score and the depth", () => {
    expect(parseScoredMove(scoreLine("cp -35"))).toEqual({
      move: "a7a8q",
      score: -35,
      depth: 3,
    });
  });

  it("ranks checkmates around the other scores", () => {
    const fromBest = ["mate 1", "mate 4", "cp 900", "mate -4", "mate -1"];
    const scores = fromBest.map(
      (score) => parseScoredMove(scoreLine(score))?.score ?? Number.NaN,
    );
    expect(scores).toEqual(scores.toSorted((a, b) => b - a));
    expect(new Set(scores).size).toBe(fromBest.length);
  });

  it.each(["info depth 3 currmove e2e4 currmovenumber 1", "bestmove e2e4"])(
    "ignores %s",
    (line) => {
      expect(parseScoredMove(line)).toBeNull();
    },
  );
});

describe("parseScore", () => {
  it.each([
    ["a score", "cp -35 nodes 9", { unit: "centipawns", amount: -35 }],
    ["a checkmate", "mate 3 nodes 9", { unit: "mate", amount: 3 }],
    ["a rough score", "cp 135 lowerbound nodes 9", null],
  ])("reads %s", (_name, score, parsed) => {
    expect(parseScore(`info depth 9 multipv 1 score ${score}`)).toEqual(parsed);
  });
});

describe("parseRatingLimits", () => {
  it.each([
    [
      "the rating option",
      "option name UCI_Elo type spin default 1320 min 1320 max 3190",
      { min: 1320, max: 3190 },
    ],
    [
      "another option",
      "option name Skill Level type spin default 20 min 0 max 20",
      null,
    ],
  ])("reads %s", (_name, line, limits) => {
    expect(parseRatingLimits(line)).toEqual(limits);
  });
});

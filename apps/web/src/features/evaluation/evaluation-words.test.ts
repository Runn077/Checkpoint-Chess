import type { Evaluation } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import {
  describeEvaluation,
  leadingSide,
  shortScore,
  signedScore,
} from "./evaluation-words";

describe("shortScore and describeEvaluation", () => {
  it.each<[Evaluation, string, string]>([
    [{ kind: "score", centipawns: 32 }, "0.3", "White is ahead by 0.3 pawns"],
    [{ kind: "score", centipawns: -150 }, "1.5", "Black is ahead by 1.5 pawns"],
    [{ kind: "score", centipawns: 1240 }, "12", "White is ahead by 12 pawns"],
    [{ kind: "score", centipawns: 996 }, "10", "White is ahead by 10 pawns"],
    [{ kind: "score", centipawns: -4 }, "0.0", "The position is even"],
    [
      { kind: "mate", winner: "black", moves: 3 },
      "M3",
      "Black can force checkmate in 3 moves",
    ],
    [
      { kind: "mate", winner: "white", moves: 1 },
      "M1",
      "White can force checkmate in 1 move",
    ],
    [{ kind: "over", winner: "white" }, "1-0", "White won"],
    [{ kind: "over", winner: null }, "½", "The game is a draw"],
  ])("words %o", (evaluation, short, sentence) => {
    expect(shortScore(evaluation)).toBe(short);
    expect(describeEvaluation(evaluation)).toBe(sentence);
  });
});

describe("leadingSide", () => {
  it.each<[Evaluation, string | null]>([
    [{ kind: "score", centipawns: 32 }, "white"],
    [{ kind: "score", centipawns: -150 }, "black"],
    [{ kind: "score", centipawns: -4 }, null],
    [{ kind: "mate", winner: "black", moves: 3 }, "black"],
    [{ kind: "over", winner: null }, null],
  ])("for %o is %s", (evaluation, side) => {
    expect(leadingSide(evaluation)).toBe(side);
  });
});

describe("signedScore", () => {
  it.each<[Evaluation, string]>([
    [{ kind: "score", centipawns: 32 }, "+0.3"],
    [{ kind: "score", centipawns: -150 }, "-1.5"],
    [{ kind: "score", centipawns: -4 }, "0.0"],
    [{ kind: "mate", winner: "black", moves: 3 }, "-M3"],
  ])("words %o as %s", (evaluation, words) => {
    expect(signedScore(evaluation)).toBe(words);
  });
});

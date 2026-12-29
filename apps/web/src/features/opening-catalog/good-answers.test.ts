import type { MoveRating } from "@checkpoint-chess/chess-core";
import { expect, it } from "vitest";
import { goodAnswers } from "./good-answers";

function answerOf(name: string) {
  return { name, moves: [], lines: [] };
}

it("puts the best answers first and leaves out weak and unrated ones", () => {
  const ratings = new Map<string, MoveRating>([
    ["A", "good"],
    ["B", "mistake"],
    ["C", "best"],
    ["D", "good"],
    ["E", "inaccuracy"],
  ]);
  const answers = ["A", "B", "C", "D", "E", "F"].map(answerOf);
  expect(goodAnswers(answers, ratings).map(({ name }) => name)).toEqual([
    "C",
    "A",
    "D",
  ]);
});

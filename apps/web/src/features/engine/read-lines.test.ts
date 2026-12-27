import { expect, it } from "vitest";
import { createLinesReader } from "./read-lines";

function read(lines: string[]) {
  const reader = createLinesReader();
  const answers = lines.map(reader);
  expect(answers.slice(0, -1).every((answer) => answer === null)).toBe(true);
  return answers.at(-1)?.map(({ moves }) => moves[0]);
}

it("gives the newest list, best move first", () => {
  expect(
    read([
      "info depth 1 multipv 1 score cp 20 nodes 9 pv d2d4",
      "info depth 1 multipv 2 score cp 10 nodes 9 pv e2e4 e7e5",
      "info depth 2 multipv 1 score cp 30 nodes 9 pv e2e4 e7e5",
      "info depth 2 multipv 2 score cp 20 nodes 9 pv d2d4 d7d5",
      "bestmove e2e4",
    ]),
  ).toEqual(["e2e4", "d2d4"]);
});

it("keeps the list before one that the end cut off", () => {
  expect(
    read([
      "info depth 1 multipv 1 score cp 20 nodes 9 pv d2d4",
      "info depth 1 multipv 2 score cp 10 nodes 9 pv e2e4",
      "info depth 2 multipv 1 score cp 30 nodes 9 pv e2e4",
      "info depth 2 multipv 2 score cp 20 upperbound nodes 9 pv d2d4",
      "bestmove e2e4",
    ]),
  ).toEqual(["d2d4", "e2e4"]);
});

it("gives fewer moves when there aren't more", () => {
  expect(
    read([
      "info depth 1 multipv 1 score mate 1 nodes 9 pv a1a8",
      "bestmove a1a8",
    ]),
  ).toEqual(["a1a8"]);
});

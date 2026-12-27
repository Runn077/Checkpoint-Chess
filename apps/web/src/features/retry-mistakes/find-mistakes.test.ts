import { expect, it } from "vitest";
import { findMistakes } from "./find-mistakes";

it("finds only the mistakes and blunders of the asked side", () => {
  const ratings = [
    "textbook",
    "blunder",
    "mistake",
    "best",
    "blunder",
    "inaccuracy",
  ] as const;
  expect(findMistakes([...ratings], "white")).toEqual([2, 4]);
  expect(findMistakes([...ratings], "black")).toEqual([1]);
});

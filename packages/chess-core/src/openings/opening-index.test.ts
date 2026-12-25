import { describe, expect, it } from "vitest";
import { applyMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import { createOpeningIndex, isOpeningMove } from "./opening-index";

const INDEX = createOpeningIndex([
  { name: "Italian Game", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"] },
]);

function isLastMoveKnown(moves: string[]): boolean {
  let fenAfter = STARTING_FEN;
  for (const san of moves) {
    const result = applyMove(fenAfter, san);
    if (!result.ok) throw new Error(result.error);
    fenAfter = result.value.fenAfter;
  }
  return isOpeningMove(INDEX, { fenAfter });
}

describe("isOpeningMove", () => {
  it.each([
    ["knows the last move of a line", ["e4", "e5", "Nf3", "Nc6", "Bc4"], true],
    ["knows a move on the way, without its own name", ["e4", "e5"], true],
    [
      "knows a position that was reached in another order",
      ["Nf3", "Nc6", "e4", "e5"],
      true,
    ],
    ["doesn't know a move outside the list", ["e4", "a6"], false],
  ])("%s", (_name, moves, isKnown) => {
    expect(isLastMoveKnown(moves)).toBe(isKnown);
  });
});

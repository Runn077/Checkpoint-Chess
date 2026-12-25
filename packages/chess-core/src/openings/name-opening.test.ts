import { describe, expect, it } from "vitest";
import { applyMove, type PlayedMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import { nameOpening } from "./name-opening";
import { createOpeningIndex } from "./opening-index";

const { names: NAMES } = createOpeningIndex(
  [
    { name: "King's Pawn Game", moves: "e4" },
    { name: "Italian Game", moves: "e4 e5 Nf3 Nc6 Bc4" },
    {
      name: "Italian Game: Two Knights Defense",
      moves: "e4 e5 Nf3 Nc6 Bc4 Nf6",
    },
    { name: "Broken", moves: "d4 d5 Kd4" },
  ].map(({ name, moves }) => ({ name, moves: moves.split(" ") })),
);

function nameAfter(moves: string): string | null {
  const played: PlayedMove[] = [];
  for (const san of moves.split(" ").filter(Boolean)) {
    const result = applyMove(played.at(-1)?.fenAfter ?? STARTING_FEN, san);
    if (!result.ok) throw new Error(result.error);
    played.push(result.value);
  }
  return nameOpening(NAMES, played);
}

describe("nameOpening", () => {
  it.each([
    ["has no name before the first move", "", null],
    ["has no name while no opening is known", "a3 a6", null],
    ["names a general opening", "e4", "King's Pawn Game"],
    ["gets more specific", "e4 e5 Nf3 Nc6 Bc4", "Italian Game"],
    [
      "knows a position that was reached in another order",
      "e4 e5 Bc4 Nf6 Nf3 Nc6",
      "Italian Game: Two Knights Defense",
    ],
    [
      "keeps the last known name between and after the known positions",
      "e4 e5 Nf3 Nc6 Bc4 h6 a3",
      "Italian Game",
    ],
    ["ignores a line with a mistake in it", "d4 d5", null],
  ])("%s", (_case, moves, name) => {
    expect(nameAfter(moves)).toBe(name);
  });
});

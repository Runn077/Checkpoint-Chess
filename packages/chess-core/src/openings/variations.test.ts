import { describe, expect, it } from "vitest";
import { applyMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import { createOpeningIndex } from "./opening-index";
import { shortVariationName, variationsAt } from "./variations";

const INDEX = createOpeningIndex(
  [
    { name: "King's Pawn Game", moves: "e4" },
    { name: "Italian Game", moves: "e4 e5 Nf3 Nc6 Bc4" },
    { name: "Italian Game: Hungarian Defense", moves: "e4 e5 Nf3 Nc6 Bc4 Be7" },
    { name: "Italian Game: Giuoco Piano", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5" },
    { name: "Italian Game: Evans Gambit", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4" },
  ].map(({ name, moves }) => ({ name, moves: moves.split(" ") })),
);

function variationsAfter(moves: string) {
  let fen = STARTING_FEN;
  for (const san of moves.split(" ").filter(Boolean)) {
    const result = applyMove(fen, san);
    if (!result.ok) throw new Error(result.error);
    fen = result.value.fenAfter;
  }
  return variationsAt(INDEX, fen);
}

describe("variationsAt", () => {
  it("starts with the first moves of the list", () => {
    expect(variationsAfter("")).toMatchObject([
      { label: "1. e4", name: "King's Pawn Game", lineCount: 5 },
    ]);
  });

  it("puts the move with the most lines after it first", () => {
    expect(variationsAfter("e4 e5 Nf3 Nc6 Bc4")).toMatchObject([
      {
        label: "3... Bc5",
        name: "Italian Game: Giuoco Piano",
        lineCount: 2,
        hasVariations: true,
      },
      {
        label: "3... Be7",
        name: "Italian Game: Hungarian Defense",
        lineCount: 1,
        hasVariations: false,
      },
    ]);
  });

  it("includes a move that only leads to a name later", () => {
    expect(variationsAfter("e4")).toMatchObject([
      { san: "e5", name: null, lineCount: 4, hasVariations: true },
    ]);
  });

  it("knows a position that was reached in another order", () => {
    expect(variationsAfter("Nf3 Nc6 e4 e5")).toMatchObject([{ san: "Bc4" }]);
  });

  it.each([
    ["where the lines end", "e4 e5 Nf3 Nc6 Bc4 Be7"],
    ["outside the list", "a3"],
  ])("has none %s", (_case, moves) => {
    expect(variationsAfter(moves)).toEqual([]);
  });
});

describe("shortVariationName", () => {
  it.each([
    ["Italian Game: Evans Gambit", "Italian Game", "Evans Gambit"],
    ["Ruy Lopez: Closed, Breyer", "Ruy Lopez: Closed", "Breyer"],
    ["Ruy Lopez: Closed, Breyer", "Ruy Lopez: Open", "Closed, Breyer"],
    ["Ruy Lopez: Closed", "Ruy Lopez: Closed", "Closed"],
    ["Italian Game", "Italian Game: Evans Gambit", "Italian Game"],
    ["Italian Game: Evans Gambit", "Open Game", "Italian Game: Evans Gambit"],
    ["Italian Game", null, "Italian Game"],
  ])("shortens %j inside %j to %j", (name, parentName, shortName) => {
    expect(shortVariationName(name, parentName)).toBe(shortName);
  });
});

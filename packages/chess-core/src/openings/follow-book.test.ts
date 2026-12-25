import { describe, expect, it } from "vitest";
import { applyMove, type PlayedMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import { followBook } from "./follow-book";
import { createOpeningBook } from "./opening-book";

const LINES = [
  { name: "Italian Game", moves: "e4 e5 Nf3 Nc6 Bc4" },
  { name: "Italian Game: Hungarian Defense", moves: "e4 e5 Nf3 Nc6 Bc4 Be7" },
  { name: "Italian Game: Giuoco Piano", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5" },
  { name: "Italian Game: Evans Gambit", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4" },
  { name: "London System", moves: "d4 Nf6 Nf3 g6 Bf4" },
  { name: "Queen's Pawn Game: London System", moves: "d4 d5 Nf3 Nf6 Bf4" },
  { name: "Sicilian Defense", moves: "e4 c5" },
].map(({ name, moves }) => ({ name, moves: moves.split(" ") }));

const ITALIAN = createOpeningBook(LINES, "Italian Game");

function play(moves: string): PlayedMove[] {
  let fen = STARTING_FEN;
  return moves.split(" ").map((san) => {
    const result = applyMove(fen, san);
    if (!result.ok) throw new Error(result.error);
    fen = result.value.fenAfter;
    return result.value;
  });
}

describe("followBook", () => {
  it("starts with the opening's first move", () => {
    expect(followBook(ITALIAN, [])).toEqual({
      status: "following",
      knownMoves: [{ san: "e4", label: "1. e4" }],
    });
  });

  it("puts the move with the most lines after it first", () => {
    expect(followBook(ITALIAN, play("e4 e5 Nf3 Nc6 Bc4"))).toMatchObject({
      knownMoves: [{ san: "Bc5" }, { san: "Be7" }],
    });
  });

  it("names the other move and the known ones when the game leaves", () => {
    expect(followBook(ITALIAN, play("e4 e5 Nf3 Nc6 d4"))).toEqual({
      status: "left",
      playedLabel: "3. d4",
      knownMoves: [{ san: "Bc4", label: "3. Bc4" }],
    });
  });

  it("still names the first other move after more moves", () => {
    expect(followBook(ITALIAN, play("e4 c5 Nf3"))).toMatchObject({
      status: "left",
      playedLabel: "1... c5",
    });
  });

  it("finishes at the end of a line and stays finished", () => {
    const line = "e4 e5 Nf3 Nc6 Bc4 Be7";
    expect(followBook(ITALIAN, play(line))).toEqual({ status: "finished" });
    expect(followBook(ITALIAN, play(`${line} d3`))).toEqual({
      status: "finished",
    });
  });

  it("includes an opening that the list also has inside another one", () => {
    const london = createOpeningBook(LINES, "London System");
    expect(followBook(london, play("d4 d5"))).toMatchObject({
      status: "following",
    });
  });

  it("knows a position that was reached in another order", () => {
    const london = createOpeningBook(LINES, "London System");
    expect(followBook(london, play("d4 d5 Nf3 Nf6 Bf4"))).toEqual({
      status: "finished",
    });
    expect(followBook(london, play("d4 Nf6 Nf3 d5"))).toMatchObject({
      knownMoves: [{ san: "Bf4" }],
    });
  });

  it("uses the moves before a mistake in the list", () => {
    const book = createOpeningBook(
      [{ name: "Broken", moves: ["e4", "Ke4"] }],
      "Broken",
    );
    expect(followBook(book, play("e4"))).toEqual({ status: "finished" });
  });
});

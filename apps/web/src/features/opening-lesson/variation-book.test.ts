import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { bookStatus, createVariationBook } from "./variation-book";

/** The Queen's Gambit Declined, and a longer line inside it. */
const BOOK = createVariationBook([
  ["d4", "d5", "c4", "e6"],
  ["d4", "Nf6", "c4", "e6", "Nc3", "d5"],
]);

function statusAfter(...moves: string[]) {
  const played = playMoves(STARTING_FEN, moves);
  expect(played).toHaveLength(moves.length);
  return bookStatus(BOOK, played);
}

describe("bookStatus", () => {
  it("knows the next move, the first way's where they share a position", () => {
    expect(statusAfter()).toEqual({ kind: "following", nextMove: "d4" });
    expect(statusAfter("d4")).toEqual({ kind: "following", nextMove: "d5" });
    expect(statusAfter("d4", "Nf6")).toEqual({
      kind: "following",
      nextMove: "c4",
    });
  });

  it("goes by the position, not the order of the moves", () => {
    expect(statusAfter("c4", "e6", "d4", "d5")).toEqual({ kind: "reached" });
  });

  it("stays reached when the game goes on", () => {
    expect(statusAfter("d4", "d5", "c4", "e6", "a3")).toEqual({
      kind: "reached",
    });
  });

  it("names the move that left the way", () => {
    expect(statusAfter("d4", "d5", "a3", "e5")).toMatchObject({
      kind: "left",
      leftWith: { label: "2. a3" },
    });
  });

  it("leaves out a way with an illegal move", () => {
    const book = createVariationBook([["e4", "e4"]]);
    expect(bookStatus(book, [])).toEqual({ kind: "left", leftWith: null });
  });
});

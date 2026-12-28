import {
  applyMove,
  createOpeningBook,
  createOpeningIndex,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import type { GameMove } from "@/features/board";
import { practiceNotes } from "./practice-notes";

const LINES = [
  { name: "King's Pawn Game", moves: ["e4", "e5"] },
  { name: "Italian Game", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"] },
  {
    name: "Italian Game: Giuoco Piano",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"],
  },
];
const BOOK = createOpeningBook(LINES, "Italian Game");
const { names } = createOpeningIndex(LINES);

function play(moves: string): GameMove[] {
  let fen = STARTING_FEN;
  return moves.split(" ").map((san) => {
    const result = applyMove(fen, san);
    if (!result.ok) throw new Error(result.error);
    fen = result.value.fenAfter;
    return { ...result.value, isAiMove: false };
  });
}

function notesAfter(moves: string, aiSide: "white" | "black" = "black") {
  return practiceNotes({ book: BOOK, names, moves: play(moves), aiSide });
}

describe("practiceNotes", () => {
  it("waits for the answer before it notes a known move", () => {
    expect(notesAfter("e4")).toEqual([]);
  });

  it("notes the move and its answer, without names on the way", () => {
    expect(notesAfter("e4 e5")).toEqual([
      { kind: "action", text: "You played 1. e4, and Black answered 1... e5" },
    ]);
  });

  it("notes a first move that answers nothing", () => {
    expect(notesAfter("e4", "white")).toEqual([
      { kind: "action", text: "White played 1. e4" },
    ]);
  });

  it("names the variation and says when the known moves end", () => {
    const [, reached, finished] = notesAfter("e4 e5 Nf3 Nc6 Bc4 Bc5");
    expect(reached?.text).toContain("Italian Game: Giuoco Piano");
    expect(finished?.text).toContain("3... Bc5 was the last known move");
  });

  it("says once that the game left the opening", () => {
    expect(notesAfter("e4 e5 d4")).toEqual([
      { kind: "text", text: expect.stringContaining("2. Nf3") },
    ]);
    expect(notesAfter("e4 e5 d4 exd4")).toHaveLength(1);
    expect(notesAfter("e4 e5 d4 exd4 c3")).toEqual([]);
  });
});

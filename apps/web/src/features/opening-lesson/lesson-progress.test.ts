import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import {
  countFound,
  LESSON_START,
  playNext,
  toggleHint,
  tryMove,
} from "./lesson-progress";

const LINE = playMoves(STARTING_FEN, ["e4", "e5", "Nf3"]);

function moveAt(index: number) {
  const move = LINE[index];
  if (!move) throw new Error(`The line has no move ${index}.`);
  return move;
}

describe("tryMove", () => {
  it("plays the line's move", () => {
    const after = tryMove(LESSON_START, moveAt(0), { from: "e2", to: "e4" });
    expect(after.played).toEqual([moveAt(0)]);
    expect(after.triedLabel).toBeNull();
  });

  it("stays in place after another move and names it", () => {
    const after = tryMove(LESSON_START, moveAt(0), { from: "d2", to: "d4" });
    expect(after.played).toBe(LESSON_START.played);
    expect(after.triedLabel).toBe("1. d4");
  });

  it("doesn't count an illegal move as a try", () => {
    expect(tryMove(LESSON_START, moveAt(0), { from: "e2", to: "e5" })).toBe(
      LESSON_START,
    );
  });
});

describe("toggleHint", () => {
  it("shows the hint for one move only", () => {
    const hinted = toggleHint(LESSON_START);
    expect(hinted.isHintShown).toBe(true);
    expect(playNext(hinted, moveAt(0)).isHintShown).toBe(false);
  });
});

describe("countFound", () => {
  it("leaves out the opponent's moves and the ones that took help", () => {
    let progress = toggleHint(LESSON_START);
    progress = tryMove(progress, moveAt(0), { from: "d2", to: "d4" });
    for (const move of LINE) progress = playNext(progress, move);
    expect(countFound(progress, "white")).toEqual({
      moveCount: 2,
      foundCount: 1,
    });
  });
});

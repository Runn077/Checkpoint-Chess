import { applyMove, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { type ShownGame, showNextStep, stepsLeft } from "./shown-game";
import type { GameMove } from "./store";

const LONG_GAME = "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6".split(" ");

function play(sans: string[]) {
  const moves: GameMove[] = [];
  for (const san of sans) {
    const result = applyMove(moves.at(-1)?.fenAfter ?? STARTING_FEN, san);
    if (!result.ok) throw new Error(result.error);
    moves.push({ ...result.value, isAiMove: false });
  }
  return moves;
}

function shownGame(moves: GameMove[], target: GameMove[]): ShownGame {
  return { moves, target, returningPiece: null };
}

describe("showNextStep", () => {
  it("undoes one move at a time and brings back each captured piece", () => {
    const moves = play(["e4", "d5", "exd5", "Qxd5"]);
    const first = showNextStep(shownGame(moves, moves.slice(0, 2)));
    expect(first.moves).toEqual(moves.slice(0, 3));
    expect(first.returningPiece).toEqual({ square: "d5", piece: "wP" });

    const second = showNextStep(first);
    expect(second.moves).toEqual(moves.slice(0, 2));
    expect(second.returningPiece).toEqual({ square: "d5", piece: "bP" });
    expect(stepsLeft(second)).toBe(0);
  });

  it("redoes one move at a time", () => {
    const moves = play(["e4", "d5", "exd5", "Qxd5"]);
    const next = showNextStep(shownGame(moves.slice(0, 2), moves));
    expect(next.moves).toEqual(moves.slice(0, 3));
    expect(stepsLeft(next)).toBe(1);
  });

  it("undoes the old move before playing a different one", () => {
    const [e4, e5] = play(["e4", "e5"]);
    const [, c5] = play(["e4", "c5"]);
    if (!e4 || !e5 || !c5) throw new Error("The moves are missing.");
    const back = showNextStep(shownGame([e4, e5], [e4, c5]));
    expect(back.moves).toEqual([e4]);
    expect(showNextStep(back).moves).toEqual([e4, c5]);
  });

  it("shows a new game at once", () => {
    expect(showNextStep(shownGame(play(LONG_GAME), [])).moves).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import {
  addMove,
  type FullGame,
  redoTurn,
  startGame,
  undoTurn,
} from "./full-game";
import type { Side } from "./sides";

function gameAfter(side: Side, ...moves: string[]): FullGame {
  return moves.reduce((game, move) => {
    const next = addMove(game, move);
    if (!next) throw new Error(`${move} is not legal.`);
    return next;
  }, startGame(side));
}

function sans({ played, undone }: FullGame) {
  return [played.map(({ san }) => san), undone.map(({ san }) => san)];
}

describe("undoTurn", () => {
  it("takes back the person's move with its answer", () => {
    const game = undoTurn(gameAfter("white", "e4", "e5", "Nf3", "Nc6"));
    expect(sans(game)).toEqual([
      ["e4", "e5"],
      ["Nf3", "Nc6"],
    ]);
  });

  it("takes back only the person's move before the answer", () => {
    const game = undoTurn(gameAfter("white", "e4", "e5", "Nf3"));
    expect(sans(game)).toEqual([["e4", "e5"], ["Nf3"]]);
  });

  it("keeps the opponent's first move", () => {
    const game = gameAfter("black", "e4");
    expect(undoTurn(game)).toBe(game);
  });
});

describe("redoTurn", () => {
  it("brings back what was undone, one turn at a time", () => {
    const game = gameAfter("black", "e4", "e5", "Nf3", "Nc6", "Bc4");
    const once = undoTurn(game);
    const twice = undoTurn(once);
    expect(sans(twice)[0]).toEqual(["e4"]);
    expect(redoTurn(twice)).toEqual(once);
    expect(redoTurn(redoTurn(twice))).toEqual(game);
    expect(redoTurn(game)).toBe(game);
  });

  it("brings back a move that has no answer yet", () => {
    const game = gameAfter("white", "e4", "e5", "Nf3");
    expect(redoTurn(undoTurn(game))).toEqual(game);
  });
});

describe("addMove", () => {
  it("replaces the moves that were taken back", () => {
    const game = addMove(undoTurn(gameAfter("white", "e4", "e5")), "d4");
    expect(game && sans(game)).toEqual([["d4"], []]);
  });

  it("refuses an illegal move", () => {
    expect(addMove(startGame("white"), "e5")).toBeNull();
  });
});

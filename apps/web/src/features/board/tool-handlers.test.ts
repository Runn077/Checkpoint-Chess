import { STARTING_FEN } from "@chess-chat/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { getBoardState } from "./board-state";
import { useGameStore } from "./store";
import { boardToolHandlers } from "./tool-handlers";

const { playMove, undoMove, resetBoard } = boardToolHandlers;

beforeEach(() => useGameStore.getState().resetBoard());

describe("boardToolHandlers", () => {
  it("plays moves for both sides", () => {
    expect(playMove({ move: "e4" })).toEqual({
      ok: true,
      value: "Played 1. e4",
    });
    expect(playMove({ move: "e5" })).toEqual({
      ok: true,
      value: "Played 1... e5",
    });
    expect(getBoardState().moves).toEqual(["e4", "e5"]);
  });

  it("explains an illegal move and leaves the board alone", () => {
    expect(playMove({ move: "Ke2" })).toEqual({
      ok: false,
      error: "Ke2 is not legal in this position.",
    });
    expect(getBoardState()).toEqual({ fen: STARTING_FEN, moves: [] });
  });

  it("undoes a move made on the board", () => {
    useGameStore.getState().playMove({ from: "e2", to: "e4" });
    expect(undoMove()).toEqual({ ok: true, value: "Took back 1. e4" });
    expect(getBoardState()).toEqual({ fen: STARTING_FEN, moves: [] });
  });

  it("explains when there is nothing to undo", () => {
    expect(undoMove()).toMatchObject({ ok: false });
  });

  it("resets the board", () => {
    playMove({ move: "d4" });
    expect(resetBoard()).toMatchObject({ ok: true });
    expect(getBoardState()).toEqual({ fen: STARTING_FEN, moves: [] });
  });
});

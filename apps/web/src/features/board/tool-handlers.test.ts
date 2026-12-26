import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { getBoardState } from "./board-state";
import { useGameStore } from "./store";
import { boardToolHandlers } from "./tool-handlers";

const { playMove, undoMove, setAiSide, resetBoard } = boardToolHandlers;

const EMPTY_BOARD = {
  fen: STARTING_FEN,
  moves: [],
  aiSide: "none",
  isAiPaused: false,
};

beforeEach(() => {
  useGameStore.getState().resetBoard();
  useGameStore.getState().setAiSide("none");
});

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
    expect(getBoardState().moves).toEqual([
      { san: "e4", isAiMove: false },
      { san: "e5", isAiMove: false },
    ]);
  });

  it("explains an illegal move and leaves the board alone", () => {
    expect(playMove({ move: "Ke2" })).toEqual({
      ok: false,
      error: "Ke2 is not legal in this position.",
    });
    expect(getBoardState()).toEqual(EMPTY_BOARD);
  });

  it("undoes a move made on the board", () => {
    useGameStore.getState().playMove({ from: "e2", to: "e4" });
    expect(undoMove()).toEqual({ ok: true, value: "Took back 1. e4" });
    expect(getBoardState()).toEqual(EMPTY_BOARD);
  });

  it("undoes the AI's reply together with the person's move", () => {
    setAiSide({ side: "black" });
    playMove({ move: "e4" });
    useGameStore.getState().playMove("e5", { isAiMove: true });
    expect(undoMove()).toEqual({
      ok: true,
      value: "Took back 1. e4 and 1... e5",
    });
  });

  it("changes the side the AI plays", () => {
    expect(setAiSide({ side: "black" })).toMatchObject({ ok: true });
    expect(getBoardState().aiSide).toBe("black");
  });

  it("explains when there is nothing to undo", () => {
    expect(undoMove()).toMatchObject({ ok: false });
  });

  it("resets the board", () => {
    playMove({ move: "d4" });
    expect(resetBoard()).toMatchObject({ ok: true });
    expect(getBoardState()).toEqual(EMPTY_BOARD);
  });
});

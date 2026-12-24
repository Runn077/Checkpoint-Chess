import { STARTING_FEN } from "@chess-chat/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "./store";
import { boardToolHandlers } from "./tool-handlers";

const { playMove, undoMove, redoMove, resetBoard } = useGameStore.getState();

function movesPlayed() {
  return useGameStore.getState().moves.map(({ san }) => san);
}

beforeEach(() => resetBoard());

describe("redoMove", () => {
  it("replays undone moves in their original order", () => {
    playMove("e4");
    playMove("e5");
    const { fen } = useGameStore.getState();
    undoMove();
    undoMove();
    expect(useGameStore.getState().fen).toBe(STARTING_FEN);

    redoMove();
    expect(movesPlayed()).toEqual(["e4"]);
    redoMove();
    expect(movesPlayed()).toEqual(["e4", "e5"]);
    expect(useGameStore.getState().fen).toBe(fen);
  });

  it("brings back a move the AI took back", () => {
    playMove("e4");
    boardToolHandlers.undoMove();
    redoMove();
    expect(movesPlayed()).toEqual(["e4"]);
  });

  it("has nothing to redo after a new move", () => {
    playMove("e4");
    undoMove();
    playMove("d4");
    expect(redoMove()).toMatchObject({ ok: false });
    expect(movesPlayed()).toEqual(["d4"]);
  });

  it("keeps the undone moves when an illegal move is tried", () => {
    playMove("e4");
    undoMove();
    playMove("Ke2");
    expect(redoMove()).toMatchObject({ ok: true });
  });

  it("has nothing to redo after a reset", () => {
    playMove("e4");
    undoMove();
    resetBoard();
    expect(redoMove()).toMatchObject({ ok: false });
  });
});

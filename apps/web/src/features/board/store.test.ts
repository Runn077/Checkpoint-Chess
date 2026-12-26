import { parsePgn, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "./store";
import { boardToolHandlers } from "./tool-handlers";

const {
  playMove,
  undoMove,
  redoMove,
  goToMove,
  setAiSide,
  setIsAiPaused,
  resetBoard,
  startNewGame,
  openGame,
} = useGameStore.getState();
const AI_MOVE = { isAiMove: true };

function movesPlayed() {
  return useGameStore.getState().moves.map(({ san }) => san);
}

beforeEach(() => {
  resetBoard();
  setAiSide("none");
});

describe("undoMove", () => {
  it("goes back to the person's turn, and redo returns to the same place", () => {
    setAiSide("black");
    for (const move of ["e4", "d4"]) {
      playMove(move);
      playMove(move === "e4" ? "e5" : "exd4", AI_MOVE);
    }
    undoMove();
    expect(movesPlayed()).toEqual(["e4", "e5"]);
    redoMove();
    expect(movesPlayed()).toEqual(["e4", "e5", "d4", "exd4"]);
    expect(useGameStore.getState().aiSide).toBe("black");
  });

  it("takes back only the person's move while the AI is thinking", () => {
    setAiSide("black");
    playMove("e4");
    playMove("e5", AI_MOVE);
    playMove("d4");
    undoMove();
    expect(movesPlayed()).toEqual(["e4", "e5"]);
  });

  it.each([
    ["both sides", "both", ["e4", "e5"], ["e4"]],
    ["the only move", "white", ["e4"], []],
  ] as const)(
    "pauses the AI when it played %s",
    (_name, side, played, remaining) => {
      setAiSide(side);
      for (const move of played) playMove(move, AI_MOVE);
      undoMove();
      expect(movesPlayed()).toEqual(remaining);
      expect(useGameStore.getState()).toMatchObject({
        aiSide: side,
        isAiPaused: true,
      });
    },
  );

  it("goes one move at a time while the AI is paused", () => {
    setAiSide("black");
    playMove("e4");
    playMove("e5", AI_MOVE);
    setIsAiPaused(true);
    undoMove();
    expect(movesPlayed()).toEqual(["e4"]);
    redoMove();
    expect(movesPlayed()).toEqual(["e4", "e5"]);
  });
});

describe("goToMove", () => {
  function playGame() {
    playMove("e4");
    playMove("e5", AI_MOVE);
    playMove("Nf3");
    playMove("Nc6", AI_MOVE);
  }

  function isAiPaused() {
    return useGameStore.getState().isAiPaused;
  }

  it("goes back and forward without losing the later moves", () => {
    playGame();
    const { fen } = useGameStore.getState();
    goToMove(1);
    expect(movesPlayed()).toEqual(["e4"]);
    goToMove(4);
    expect(movesPlayed()).toEqual(["e4", "e5", "Nf3", "Nc6"]);
    expect(useGameStore.getState().fen).toBe(fen);
  });

  it("leaves the later moves to redo until a new move replaces them", () => {
    playGame();
    goToMove(2);
    redoMove();
    expect(movesPlayed()).toEqual(["e4", "e5", "Nf3"]);
    goToMove(2);
    playMove("d4");
    expect(movesPlayed()).toEqual(["e4", "e5", "d4"]);
    expect(redoMove()).toMatchObject({ ok: false });
  });

  it("pauses the AI only while it would replace the later moves", () => {
    setAiSide("black");
    playGame();
    goToMove(2);
    expect(isAiPaused()).toBe(false);
    goToMove(1);
    expect(isAiPaused()).toBe(true);
    goToMove(4);
    expect(isAiPaused()).toBe(false);
  });

  it.each([
    ["a new move", () => playMove("c5")],
    ["a new game", startNewGame],
    ["an undo to the person's turn", undoMove],
    ["a redo to the person's turn", redoMove],
  ])("resumes the AI after %s", (_name, act) => {
    setAiSide("black");
    playGame();
    goToMove(1);
    act();
    expect(isAiPaused()).toBe(false);
  });

  it("keeps a pause the person chose", () => {
    setAiSide("black");
    playGame();
    setIsAiPaused(true);
    goToMove(1);
    goToMove(4);
    playMove("Bc4");
    expect(isAiPaused()).toBe(true);
  });
});

describe("setAiSide", () => {
  it("resumes a paused AI", () => {
    setAiSide("both");
    setIsAiPaused(true);
    setAiSide("black");
    expect(useGameStore.getState().isAiPaused).toBe(false);
  });
});

describe("startNewGame", () => {
  it("clears the game but keeps the side the AI plays and its pause", () => {
    setAiSide("both");
    playMove("e4", AI_MOVE);
    setIsAiPaused(true);
    startNewGame();
    expect(useGameStore.getState()).toMatchObject({
      fen: STARTING_FEN,
      moves: [],
      aiSide: "both",
      isAiPaused: true,
    });
  });

  it("can be told apart from a reset by the AI", () => {
    const { newGameCount } = useGameStore.getState();
    boardToolHandlers.resetBoard();
    expect(useGameStore.getState().newGameCount).toBe(newGameCount);
    startNewGame();
    expect(useGameStore.getState().newGameCount).toBe(newGameCount + 1);
  });
});

describe("openGame", () => {
  function openShortGame() {
    const game = parsePgn('[White "Anna"]\n\n1. e4 e5 2. Nf3');
    if (!game.ok) throw new Error(game.error);
    openGame(game.value);
  }

  it("replaces the game and steps through the new one move by move", () => {
    setAiSide("black");
    playMove("d4");
    openShortGame();
    expect(useGameStore.getState().fen).toBe(STARTING_FEN);
    for (const played of [["e4"], ["e4", "e5"], ["e4", "e5", "Nf3"]]) {
      redoMove();
      expect(movesPlayed()).toEqual(played);
    }
  });

  it("keeps the players' names until nothing of their game is left", () => {
    const players = () => useGameStore.getState().players;
    openShortGame();
    goToMove(2);
    playMove("d4");
    expect(players()).toEqual({ white: "Anna", black: null });

    goToMove(0);
    playMove("d4");
    expect(players().white).toBeNull();

    openShortGame();
    startNewGame();
    expect(players().white).toBeNull();
  });

  it("keeps the AI from moving, also at the end and after a new move", () => {
    setAiSide("black");
    openShortGame();
    goToMove(3);
    expect(useGameStore.getState().isAiPaused).toBe(true);
    goToMove(2);
    playMove("d4");
    expect(useGameStore.getState().isAiPaused).toBe(true);
  });

  it("resumes the AI with a new game, also after opening two games", () => {
    setAiSide("black");
    openShortGame();
    openShortGame();
    startNewGame();
    expect(useGameStore.getState().isAiPaused).toBe(false);
  });

  it("keeps a pause the person chose", () => {
    setAiSide("black");
    setIsAiPaused(true);
    openShortGame();
    startNewGame();
    expect(useGameStore.getState().isAiPaused).toBe(true);
  });

  it("pauses nothing when the AI plays neither side", () => {
    openShortGame();
    expect(useGameStore.getState().isAiPaused).toBe(false);
  });
});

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

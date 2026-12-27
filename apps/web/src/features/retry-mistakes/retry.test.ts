import { parsePgn } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { useBoardViewStore, useGameStore } from "@/features/board";
import { readAttempt } from "./read-attempt";
import { nextMistake, startRetry, stopRetry, tryAgain } from "./retry";
import { useRetryStore } from "./store";

const PGN = "1. e4 e5 2. Nf3 f6 3. Nxe5 fxe5";
/** Where Black's f6 and fxe5 are in the game. */
const MISTAKES = [3, 5];

const { playMove, goToMove, setAiSide, setIsAiPaused, startNewGame, openGame } =
  useGameStore.getState();

function movesPlayed() {
  return useGameStore.getState().moves.map(({ san }) => san);
}

function attempt() {
  const { moves, openedGame } = useGameStore.getState();
  const { retry } = useRetryStore.getState();
  const mistake = retry?.mistakes[retry.current];
  if (mistake === undefined) throw new Error("There is no retry.");
  return readAttempt(moves, openedGame ?? [], mistake);
}

function playHere() {
  for (const move of ["e4", "e5", "Nf3", "f6", "Nxe5", "fxe5"]) playMove(move);
}

beforeEach(() => {
  useRetryStore.setState({ retry: null });
  startNewGame();
  setAiSide("none");
});

describe("in an opened game", () => {
  beforeEach(() => {
    const game = parsePgn(PGN);
    if (!game.ok) throw new Error(game.error);
    openGame(game.value);
    startRetry("black", MISTAKES);
  });

  it("starts before the first mistake, from that side", () => {
    expect(movesPlayed()).toEqual(["e4", "e5", "Nf3"]);
    expect(useBoardViewStore.getState().isFlipped).toBe(true);
    expect(attempt()).toEqual({ kind: "open" });
  });

  it("keeps the game while other moves are tried", () => {
    playMove("Nc6");
    expect(attempt()).toMatchObject({ kind: "tried", move: { san: "Nc6" } });
    playMove("Bb5");
    expect(attempt()).toMatchObject({ kind: "tried", move: { san: "Nc6" } });
    tryAgain();
    expect(attempt()).toEqual({ kind: "open" });
    expect(useGameStore.getState().openedGame).toHaveLength(6);
  });

  it("notices the game's own move and other positions", () => {
    playMove("f6");
    expect(attempt()).toEqual({ kind: "repeated" });
    playMove("Nxe5");
    expect(attempt()).toEqual({ kind: "away" });
    goToMove(1);
    expect(attempt()).toEqual({ kind: "away" });
    playMove("c5");
    playMove("Nf3");
    playMove("d6");
    expect(attempt()).toEqual({ kind: "away" });
  });

  it("goes through the mistakes, then ends and leaves the game open", () => {
    nextMistake();
    expect(movesPlayed()).toHaveLength(5);
    nextMistake();
    expect(useRetryStore.getState().retry).toBeNull();
    expect(useGameStore.getState().openedGame).toHaveLength(6);
  });

  it("doesn't touch another game", () => {
    startNewGame();
    playMove("d4");
    tryAgain();
    stopRetry();
    expect(movesPlayed()).toEqual(["d4"]);
  });
});

describe("in a game played here", () => {
  it("holds the AI, then goes back to the end so the game can go on", () => {
    playHere();
    setAiSide("white");
    startRetry("black", MISTAKES);
    playMove("Nc6");
    expect(useGameStore.getState().isAiPaused).toBe(true);

    stopRetry();
    expect(movesPlayed()).toHaveLength(6);
    expect(useGameStore.getState()).toMatchObject({
      openedGame: null,
      branch: null,
      isAiPaused: false,
    });
  });

  it("can switch sides and still release the game", () => {
    playHere();
    startRetry("black", MISTAKES);
    startRetry("white", [4]);
    expect(movesPlayed()).toHaveLength(4);
    stopRetry();
    expect(useGameStore.getState().openedGame).toBeNull();
  });

  it("keeps a pause the person chose", () => {
    playHere();
    setAiSide("white");
    setIsAiPaused(true);
    startRetry("black", MISTAKES);
    stopRetry();
    expect(useGameStore.getState().isAiPaused).toBe(true);
  });
});

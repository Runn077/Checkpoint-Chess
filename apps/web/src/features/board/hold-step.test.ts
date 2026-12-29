import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Hold, repeatWhileHeld } from "./hold-step";
import { stepGame } from "./step-game";
import { useGameStore } from "./store";

const PRESS_MS = 100;
const LONG_HOLD_MS = 10_000;
/** Enough for one repeated step, but not for a second one. */
const ONE_REPEAT_MS = 450;

const game = () => useGameStore.getState();
let hold: Hold | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  useGameStore.setState(useGameStore.getInitialState());
  for (const san of ["e4", "e5", "Nf3", "Nc6", "Bb5"]) game().playMove(san);
});

afterEach(() => {
  hold?.stop();
  vi.useRealTimers();
});

describe("repeatWhileHeld", () => {
  it("does nothing during a normal press", () => {
    hold = repeatWhileHeld("undoMove", stepGame);
    vi.advanceTimersByTime(PRESS_MS);
    hold.stop();
    vi.advanceTimersByTime(LONG_HOLD_MS);
    expect(game().moves).toHaveLength(5);
    expect(hold.hasRepeated()).toBe(false);
  });

  it("stops when it is let go", () => {
    hold = repeatWhileHeld("undoMove", stepGame);
    vi.advanceTimersByTime(ONE_REPEAT_MS);
    hold.stop();
    vi.advanceTimersByTime(LONG_HOLD_MS);
    expect(game().moves).toHaveLength(4);
    expect(hold.hasRepeated()).toBe(true);
  });

  it("goes to the start of the game and back to its end", () => {
    hold = repeatWhileHeld("undoMove", stepGame);
    vi.advanceTimersByTime(LONG_HOLD_MS);
    expect(game().moves).toHaveLength(0);

    hold = repeatWhileHeld("redoMove", stepGame);
    vi.advanceTimersByTime(LONG_HOLD_MS);
    expect(game().moves).toHaveLength(5);
  });

  it("stops at the person's first turn instead of pausing the AI", () => {
    game().undoMove();
    game().setAiSide("white");
    hold = repeatWhileHeld("undoMove", stepGame);
    vi.advanceTimersByTime(LONG_HOLD_MS);
    expect(game().moves.map(({ san }) => san)).toEqual(["e4"]);
    expect(game().isAiPaused).toBe(false);
  });
});

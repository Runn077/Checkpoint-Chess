import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGameStore } from "@/features/board";
import {
  KNOWN_MOVE_DELAY_MS,
  SLOW_MOVE_MS,
  startAutoMove,
  startKnownMove,
} from "./auto-play";
import { findBestMove } from "./find-best-move";
import { useAutoPlayStore } from "./store";

vi.mock("./find-best-move");

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  useGameStore.getState().resetBoard();
  useAutoPlayStore.setState({
    isSlow: false,
    failedFen: null,
    requestedAfter: null,
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("startAutoMove", () => {
  it("plays Stockfish's move and marks it as the AI's", async () => {
    vi.mocked(findBestMove).mockResolvedValue({ ok: true, value: "g1f3" });
    startAutoMove(STARTING_FEN);
    await vi.runAllTimersAsync();
    expect(useGameStore.getState().moves).toMatchObject([
      { san: "Nf3", isAiMove: true },
    ]);
  });

  it("remembers where Stockfish failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(findBestMove).mockResolvedValue({ ok: false, error: "Slow" });
    startAutoMove(STARTING_FEN);
    await vi.runAllTimersAsync();
    expect(useAutoPlayStore.getState()).toMatchObject({
      isSlow: false,
      failedFen: STARTING_FEN,
    });
  });

  it("isn't slow or failed after it is canceled", async () => {
    vi.mocked(findBestMove).mockImplementation(
      (_fen, { abortSignal }) =>
        new Promise((resolve) => {
          abortSignal.addEventListener("abort", () =>
            resolve({ ok: false, error: "Stopped." }),
          );
        }),
    );
    const cancel = startAutoMove(STARTING_FEN);
    vi.advanceTimersByTime(SLOW_MOVE_MS);
    expect(useAutoPlayStore.getState().isSlow).toBe(true);

    cancel();
    await vi.runAllTimersAsync();
    expect(useAutoPlayStore.getState()).toMatchObject({
      isSlow: false,
      failedFen: null,
    });
  });
});

describe("startKnownMove", () => {
  it("plays the move after a short delay, without Stockfish", () => {
    startKnownMove(STARTING_FEN, "e4");
    expect(useGameStore.getState().moves).toEqual([]);
    vi.advanceTimersByTime(KNOWN_MOVE_DELAY_MS);
    expect(useGameStore.getState().moves).toMatchObject([
      { san: "e4", isAiMove: false },
    ]);
    expect(findBestMove).not.toHaveBeenCalled();
  });

  it("plays nothing after it is canceled", () => {
    const cancel = startKnownMove(STARTING_FEN, "e4");
    cancel();
    vi.advanceTimersByTime(KNOWN_MOVE_DELAY_MS);
    expect(useGameStore.getState().moves).toEqual([]);
  });
});

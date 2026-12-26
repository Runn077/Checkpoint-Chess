import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGameStore } from "@/features/board";
import { findBestMove } from "./find-best-move";
import { useStrengthStore } from "./strength-store";
import { engineToolHandlers } from "./tool-handlers";

vi.mock("./find-best-move");

const FOOLS_MATE = ["f3", "e5", "g4", "Qh4#"];

function playEngineMove(side: "White" | "Black") {
  const { signal } = new AbortController();
  return engineToolHandlers.playEngineMove({ side }, { abortSignal: signal });
}

function movesPlayed() {
  return useGameStore.getState().moves.map(({ san }) => san);
}

beforeEach(() => {
  vi.resetAllMocks();
  useGameStore.getState().resetBoard();
  useStrengthStore.setState({ rating: null, level: null });
});

describe("playEngineMove", () => {
  it("plays the move Stockfish chose", async () => {
    vi.mocked(findBestMove).mockResolvedValue({ ok: true, value: "g1f3" });
    expect(await playEngineMove("White")).toEqual({
      ok: true,
      value: "Played 1. Nf3",
    });
    expect(movesPlayed()).toEqual(["Nf3"]);
  });

  it("plays at the chosen rating", async () => {
    vi.mocked(findBestMove).mockResolvedValue({ ok: true, value: "g1f3" });
    useStrengthStore.setState({ rating: 1500 });
    await playEngineMove("White");
    expect(findBestMove).toHaveBeenCalledWith(
      STARTING_FEN,
      expect.objectContaining({ rating: 1500 }),
    );
  });

  it("plays at the chosen level", async () => {
    vi.mocked(findBestMove).mockResolvedValue({ ok: true, value: "g1f3" });
    useStrengthStore.setState({ level: "easy" });
    await playEngineMove("White");
    expect(findBestMove).toHaveBeenCalledWith(
      STARTING_FEN,
      expect.objectContaining({ level: "easy" }),
    );
  });

  it("doesn't move for the side that isn't to move", async () => {
    expect(await playEngineMove("Black")).toEqual({
      ok: false,
      error: "It is White's turn, not Black's.",
    });
    expect(findBestMove).not.toHaveBeenCalled();
  });

  it("explains that a finished game has no moves", async () => {
    for (const move of FOOLS_MATE) useGameStore.getState().playMove(move);
    expect(await playEngineMove("White")).toEqual({
      ok: false,
      error: "The game is over: checkmate.",
    });
  });

  it("drops the move if the board changed meanwhile", async () => {
    vi.mocked(findBestMove).mockImplementation(async () => {
      useGameStore.getState().playMove("d4");
      return { ok: true, value: "g1f3" };
    });
    expect(await playEngineMove("White")).toMatchObject({ ok: false });
    expect(movesPlayed()).toEqual(["d4"]);
  });

  it("tells the person when Stockfish fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(findBestMove).mockResolvedValue({ ok: false, error: "Slow" });
    expect(await playEngineMove("White")).toEqual({
      ok: false,
      failure: expect.any(String),
    });
    expect(movesPlayed()).toEqual([]);
  });
});

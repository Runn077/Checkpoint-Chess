import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chooseMove } from "./choose-move";
import { findBestMove } from "./find-best-move";

vi.mock("./find-best-move");

const FOUND = { ok: true, value: "e2e4" } as const;

beforeEach(() => {
  vi.resetAllMocks();
});

describe("chooseMove", () => {
  it("runs one search at a time", async () => {
    let finishFirst = () => {};
    vi.mocked(findBestMove).mockReturnValueOnce(
      new Promise((resolve) => {
        finishFirst = () => resolve(FOUND);
      }),
    );
    vi.mocked(findBestMove).mockResolvedValueOnce(FOUND);
    const { signal } = new AbortController();
    const first = chooseMove(STARTING_FEN, signal);
    const second = chooseMove(STARTING_FEN, signal);
    await vi.waitFor(() => expect(findBestMove).toHaveBeenCalledTimes(1));

    finishFirst();
    expect(await first).toEqual(FOUND);
    expect(await second).toEqual(FOUND);
    expect(findBestMove).toHaveBeenCalledTimes(2);
  });

  it("skips a search that was stopped before its turn", async () => {
    const stop = new AbortController();
    const stopped = chooseMove(STARTING_FEN, stop.signal);
    stop.abort();
    expect(await stopped).toMatchObject({ ok: false });
    expect(findBestMove).not.toHaveBeenCalled();
  });
});

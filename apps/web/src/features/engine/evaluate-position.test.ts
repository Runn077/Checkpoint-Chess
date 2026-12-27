import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { evaluatePosition } from "./evaluate-position";

const AFTER_E4_FEN =
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

/** Stands in for Stockfish, and answers every search at once. */
class FakeWorker extends EventTarget {
  static searchedFens: string[] = [];
  terminate = vi.fn();

  postMessage(command: string) {
    if (command.startsWith("position fen ")) {
      FakeWorker.searchedFens.push(command.replace("position fen ", ""));
    }
    if (!command.startsWith("go ")) return;
    for (const data of [
      "info depth 1 score cp 10 nodes 9 pv e7e5",
      "info depth 2 score cp 30 nodes 9 pv e7e5 g1f3",
      "info depth 3 score cp 90 lowerbound nodes 9 pv e7e5",
      "bestmove e7e5",
    ]) {
      this.dispatchEvent(new MessageEvent("message", { data }));
    }
  }
}

beforeEach(() => {
  FakeWorker.searchedFens = [];
  vi.stubGlobal("Worker", FakeWorker);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("evaluatePosition", () => {
  it("gives the last exact score from White's side, and the best move with its line", async () => {
    const { signal } = new AbortController();
    expect(await evaluatePosition(AFTER_E4_FEN, signal)).toEqual({
      ok: true,
      value: {
        evaluation: { kind: "score", centipawns: -30 },
        bestMove: "e7e5",
        line: ["e7e5", "g1f3"],
      },
    });
  });

  it("skips a position that was left before its turn", async () => {
    const left = new AbortController();
    const skipped = evaluatePosition(STARTING_FEN, left.signal);
    const wanted = evaluatePosition(AFTER_E4_FEN, new AbortController().signal);
    left.abort();
    expect(await skipped).toMatchObject({ ok: false });
    expect(await wanted).toMatchObject({ ok: true });
    expect(FakeWorker.searchedFens).toEqual([AFTER_E4_FEN]);
  });
});

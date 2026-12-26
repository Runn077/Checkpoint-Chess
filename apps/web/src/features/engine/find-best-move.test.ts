import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ENGINE_TIMEOUT_MS } from "./ask-engine";
import { findBestMove } from "./find-best-move";
import type { Level } from "./levels";
import { readRatingLimits } from "./read-rating-limits";
import type { Style } from "./styles";

/** Stands in for the browser's Worker, which Node.js doesn't have. */
class FakeWorker extends EventTarget {
  static created: FakeWorker[] = [];
  postMessage = vi.fn();
  terminate = vi.fn();

  constructor() {
    super();
    FakeWorker.created.push(this);
  }

  say(line: string) {
    this.dispatchEvent(new MessageEvent("message", { data: line }));
  }
}

function newestWorker() {
  const newest = FakeWorker.created.at(-1);
  if (!newest) throw new Error("No worker was created.");
  return newest;
}

function search(
  abortSignal = new AbortController().signal,
  level: Level | null = null,
  style: Style = "balanced",
) {
  return findBestMove(STARTING_FEN, {
    rating: null,
    level,
    style,
    abortSignal,
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("Worker", FakeWorker);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("findBestMove", () => {
  it("returns the move and keeps the engine for the next search", async () => {
    const first = search();
    const engine = newestWorker();
    engine.say("info depth 1");
    engine.say("bestmove e2e4");
    expect(await first).toEqual({ ok: true, value: "e2e4" });

    const second = search();
    expect(newestWorker()).toBe(engine);
    engine.say("bestmove d2d4");
    expect(await second).toEqual({ ok: true, value: "d2d4" });
  });

  it("lets a level choose from the scored moves", async () => {
    const easy = search(undefined, "easy");
    const engine = newestWorker();
    engine.say("info depth 1 multipv 1 score cp 20 pv a2a3");
    engine.say("bestmove e2e4");
    expect(await easy).toEqual({ ok: true, value: "a2a3" });
  });

  it("lets a style choose between moves that are about as good", async () => {
    const styled = search(undefined, null, "defensive");
    const engine = newestWorker();
    engine.say("bestmove a2a3");
    // The second search starts once the first one's answer has arrived.
    await vi.advanceTimersByTimeAsync(0);
    engine.say("info depth 1 multipv 1 score cp 20 pv a2a3");
    engine.say("info depth 1 multipv 2 score cp 20 pv g1f3");
    engine.say("bestmove a2a3");
    expect(await styled).toEqual({ ok: true, value: "g1f3" });
  });

  it.each([
    ["never answers", () => vi.advanceTimersByTime(ENGINE_TIMEOUT_MS)],
    ["can't start", () => newestWorker().dispatchEvent(new Event("error"))],
  ])(
    "fails and starts fresh when the engine %s",
    async (_name, breakEngine) => {
      const failed = search();
      const brokenEngine = newestWorker();
      breakEngine();
      expect(await failed).toMatchObject({ ok: false });
      expect(brokenEngine.terminate).toHaveBeenCalled();

      const next = search();
      expect(newestWorker()).not.toBe(brokenEngine);
      newestWorker().say("bestmove e2e4");
      expect(await next).toMatchObject({ ok: true });
    },
  );

  it("ends the search when the person presses Stop", async () => {
    const stop = new AbortController();
    const stopped = search(stop.signal);
    stop.abort();
    expect(await stopped).toMatchObject({ ok: false });
    expect(newestWorker().terminate).toHaveBeenCalled();
  });
});

describe("readRatingLimits", () => {
  it("reads them without disturbing a search", async () => {
    const running = search();
    const searchEngine = newestWorker();

    const limits = readRatingLimits(new AbortController().signal);
    const limitsEngine = newestWorker();
    expect(limitsEngine).not.toBe(searchEngine);
    limitsEngine.say("option name UCI_Elo type spin default 5 min 5 max 9");
    expect(await limits).toEqual({ ok: true, value: { min: 5, max: 9 } });
    expect(limitsEngine.terminate).toHaveBeenCalled();

    searchEngine.say("bestmove e2e4");
    expect(await running).toEqual({ ok: true, value: "e2e4" });
  });
});

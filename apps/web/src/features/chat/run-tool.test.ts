import type { ToolHandlers } from "@checkpoint-chess/ai";
import { describe, expect, it, vi } from "vitest";
import { runTool } from "./run-tool";

const STOPPED = { ok: false, error: "The user pressed Stop." };

function handlersWith(undoMove: ToolHandlers["undoMove"]): ToolHandlers {
  const unused = () => ({ ok: true, value: "" }) as const;
  return {
    playMove: unused,
    playEngineMove: unused,
    setAiSide: unused,
    resetBoard: unused,
    startOpeningPractice: unused,
    stopOpeningPractice: unused,
    undoMove,
  };
}

function run(undoMove: ToolHandlers["undoMove"], stop = new AbortController()) {
  const context = { abortSignal: stop.signal };
  return runTool(handlersWith(undoMove), "undoMove", {}, context);
}

describe("runTool", () => {
  it("answers even when the handler crashes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const crash = async () => {
      throw new Error("Bug");
    };
    expect(await run(crash)).toEqual({
      ok: false,
      failure: expect.any(String),
    });
  });

  it("doesn't start after the person pressed Stop", async () => {
    const stop = new AbortController();
    stop.abort();
    const handler = vi.fn();
    expect(await run(handler, stop)).toEqual(STOPPED);
    expect(handler).not.toHaveBeenCalled();
  });

  it("shows no failure when the person stopped it", async () => {
    const stop = new AbortController();
    const interrupted = async () => {
      stop.abort();
      return { ok: false, failure: "Broken" } as const;
    };
    expect(await run(interrupted, stop)).toEqual(STOPPED);
  });
});

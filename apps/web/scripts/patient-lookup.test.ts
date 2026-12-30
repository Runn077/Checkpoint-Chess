import type { MoveStatsResult } from "@checkpoint-chess/lichess/move-stats";
import { describe, expect, it, vi } from "vitest";
import {
  createPatientLookup,
  LOOKUP_GAP_MS,
  SLOW_DOWN_MS,
} from "./patient-lookup";

const STATS = { gameCount: 1, moves: [] };
const FOUND: MoveStatsResult = { ok: true, value: STATS };
const SLOW_DOWN: MoveStatsResult = { ok: false, problem: "rate-limited" };

function setUp(...answers: MoveStatsResult[]) {
  const ask = vi.fn(async () => answers.shift() ?? FOUND);
  const wait = vi.fn(async (_ms: number) => {});
  return { ask, wait, lookUp: createPatientLookup({ ask, wait }) };
}

describe("createPatientLookup", () => {
  it("leaves a gap before each request", async () => {
    const { lookUp, wait } = setUp();
    await lookUp("a");
    await lookUp("b");
    expect(wait.mock.calls).toEqual([[LOOKUP_GAP_MS], [LOOKUP_GAP_MS]]);
  });

  it("waits and asks again when told to slow down", async () => {
    const { lookUp, wait } = setUp(SLOW_DOWN, FOUND);
    expect(await lookUp("a")).toEqual(STATS);
    expect(wait).toHaveBeenLastCalledWith(SLOW_DOWN_MS);
  });

  it("stops the second time, also for a later position", async () => {
    const { ask, lookUp } = setUp(SLOW_DOWN, FOUND, SLOW_DOWN);
    await lookUp("a");
    await expect(lookUp("b")).rejects.toThrow("rate-limited");
    expect(ask).toHaveBeenCalledTimes(3);
  });

  it("doesn't ask again after another problem", async () => {
    const { ask, lookUp } = setUp({ ok: false, problem: "invalid-token" });
    await expect(lookUp("a")).rejects.toThrow("invalid-token");
    expect(ask).toHaveBeenCalledTimes(1);
  });
});

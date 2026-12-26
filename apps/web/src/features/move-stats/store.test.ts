import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { beforeEach, describe, expect, it } from "vitest";
import { statsKey, useMoveStatsStore } from "./store";

const { setLowest, setHighest, addResult, retry } =
  useMoveStatsStore.getState();

beforeEach(() => {
  useMoveStatsStore.setState(useMoveStatsStore.getInitialState());
});

describe("the rating range", () => {
  it("covers one group when both ends are the same", () => {
    setLowest(2000);
    setHighest(2000);
    expect(useMoveStatsStore.getState().ratingRange).toEqual({
      lowest: 2000,
      highest: 2000,
    });
  });

  it("moves the other end along instead of turning upside down", () => {
    setHighest(1400);
    setLowest(1800);
    expect(useMoveStatsStore.getState().ratingRange).toEqual({
      lowest: 1800,
      highest: 1800,
    });
    setHighest(1000);
    expect(useMoveStatsStore.getState().ratingRange).toEqual({
      lowest: 1000,
      highest: 1000,
    });
  });
});

it("keeps earlier answers when a lookup fails", () => {
  addResult("a", { ok: true, value: { gameCount: 1, moves: [] } });
  addResult("b", { ok: false, problem: "failed" });
  expect(useMoveStatsStore.getState().problem).toBe("failed");
  expect(useMoveStatsStore.getState().statsByKey.has("a")).toBe(true);
  retry();
  expect(useMoveStatsStore.getState().problem).toBeNull();
});

it("uses one key for a position, whatever its move counters say", () => {
  const range = { lowest: 0, highest: 2500 } as const;
  const laterFen = STARTING_FEN.replace("0 1", "4 3");
  expect(statsKey(laterFen, range)).toBe(statsKey(STARTING_FEN, range));
});

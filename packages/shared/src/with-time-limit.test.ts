import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createFairQueue } from "./create-fair-queue";
import { withTimeLimit } from "./with-time-limit";

const LIMIT_MS = 1000;

/** Like a stalled request that doesn't even react to its signal. */
const stall = () => new Promise<never>(() => {});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it("gives the task's result", async () => {
  const { signal } = new AbortController();
  expect(await withTimeLimit(async () => "done", LIMIT_MS, signal)).toBe(
    "done",
  );
  expect(vi.getTimerCount()).toBe(0);
});

it("lets the next task in a queue run after one that stalls", async () => {
  const runInTurn = createFairQueue({ maxWaiting: 1, maxWaitingPerCaller: 1 });
  const { signal: abortSignal } = new AbortController();
  const caller = "anna";
  const stalled = runInTurn({
    caller,
    task: () => withTimeLimit(stall, LIMIT_MS, abortSignal),
    abortSignal,
  });
  const next = runInTurn({ caller, task: async () => "next", abortSignal });
  const outcome = expect(stalled).rejects.toThrow("No answer");
  await vi.advanceTimersByTimeAsync(LIMIT_MS);
  await outcome;
  expect(await next).toBe("next");
});

it("ends when the caller stops it, and tells the task", async () => {
  const caller = new AbortController();
  let taskSignal: AbortSignal | undefined;
  const stopped = withTimeLimit(
    (signal) => {
      taskSignal = signal;
      return stall();
    },
    LIMIT_MS,
    caller.signal,
  );
  caller.abort();
  await expect(stopped).rejects.toThrow();
  expect(taskSignal?.aborted).toBe(true);
});

it("doesn't start a task that was stopped before its turn", async () => {
  const task = vi.fn(stall);
  await expect(
    withTimeLimit(task, LIMIT_MS, AbortSignal.abort()),
  ).rejects.toThrow();
  expect(task).not.toHaveBeenCalled();
});

import { expect, it } from "vitest";
import { createFairQueue } from "./create-fair-queue";

const LIMITS = { maxWaiting: 4, maxWaitingPerCaller: 3 };

const { signal } = new AbortController();

/** A queue whose tasks note when they start and run until they are finished. */
function setUp() {
  const runInTurn = createFairQueue(LIMITS);
  const started: string[] = [];
  const finishers: (() => void)[] = [];

  function add(caller: string, name: string, abortSignal = signal) {
    const task = () => {
      started.push(name);
      return new Promise<string>((resolve) => {
        finishers.push(() => resolve(name));
      });
    };
    const result = runInTurn({ caller, task, abortSignal });
    // Each test checks the results it cares about.
    result.catch(() => {});
    return result;
  }

  /** Ends the running task, and lets the next one start. */
  async function finishOne() {
    finishers.shift()?.();
    await new Promise((resolve) => setTimeout(resolve));
  }

  return { runInTurn, started, add, finishOne };
}

it("starts a task only after the one before it, even if that failed", async () => {
  const { runInTurn, started, add } = setUp();
  const failing = runInTurn({
    caller: "anna",
    task: async () => {
      throw new Error("No answer");
    },
    abortSignal: signal,
  });
  add("anna", "second");
  expect(started).toEqual([]);
  await expect(failing).rejects.toThrow("No answer");
  await Promise.resolve();
  expect(started).toEqual(["second"]);
});

it("lets callers take turns", async () => {
  const { started, add, finishOne } = setUp();
  for (const name of ["anna 1", "anna 2", "anna 3"]) add("anna", name);
  add("ben", "ben 1");
  for (let count = 0; count < 3; count += 1) await finishOne();
  expect(started).toEqual(["anna 1", "anna 2", "ben 1", "anna 3"]);
});

it("refuses a caller who has too many tasks waiting, but not the others", async () => {
  const { started, add, finishOne } = setUp();
  for (const name of ["running", "1", "2", "3"]) add("anna", name);
  await expect(add("anna", "4")).rejects.toMatchObject({ isCallersOwn: true });
  add("ben", "ben");
  await finishOne();
  await finishOne();
  expect(started).toEqual(["running", "1", "ben"]);
});

it("refuses everyone when too many tasks are waiting in total", async () => {
  const { add } = setUp();
  for (const caller of ["a", "b", "c", "d", "e"]) add(caller, caller);
  await expect(add("f", "f")).rejects.toMatchObject({ isCallersOwn: false });
});

it("frees the place of a caller who leaves", async () => {
  const { started, add, finishOne } = setUp();
  const leaving = new AbortController();
  add("anna", "running");
  add("anna", "1");
  const left = add("anna", "2", leaving.signal);
  add("anna", "3");
  leaving.abort(new Error("Left"));
  await expect(left).rejects.toThrow("Left");
  add("anna", "4");
  for (let count = 0; count < 3; count += 1) await finishOne();
  expect(started).toEqual(["running", "1", "3", "4"]);
});

it("runs tasks again after it was empty", async () => {
  const { started, add, finishOne } = setUp();
  add("anna", "1");
  await finishOne();
  add("anna", "2");
  expect(started).toEqual(["1", "2"]);
});

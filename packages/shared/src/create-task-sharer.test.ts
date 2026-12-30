import { expect, it, vi } from "vitest";
import { createTaskSharer } from "./create-task-sharer";

const { signal } = new AbortController();

/** Runs until its signal stops it. */
const runUntilStopped = (signal: AbortSignal) =>
  new Promise<never>((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(new Error("Stopped")));
  });

it("runs a task once for everyone who asks while it runs", async () => {
  const share = createTaskSharer<string>();
  const task = vi.fn(async () => "done");
  const results = [share("a", task, signal), share("a", task, signal)];
  expect(await Promise.all(results)).toEqual(["done", "done"]);
  expect(task).toHaveBeenCalledTimes(1);
});

it("runs a task again once it has ended, even if it failed", async () => {
  const share = createTaskSharer<string>();
  const task = vi.fn(async () => "done");
  task.mockRejectedValueOnce(new Error("No answer"));
  await expect(share("a", task, signal)).rejects.toThrow("No answer");
  expect(await share("a", task, signal)).toBe("done");
});

it("keeps the task going when one of its callers leaves", async () => {
  const share = createTaskSharer<string>();
  const leaving = new AbortController();
  let finish = (_result: string) => {};
  let taskSignal: AbortSignal | undefined;
  const task = (signal: AbortSignal) => {
    taskSignal = signal;
    return new Promise<string>((resolve) => {
      finish = resolve;
    });
  };
  share("a", task, leaving.signal);
  const staying = share("a", task, signal);
  leaving.abort();
  expect(taskSignal?.aborted).toBe(false);
  finish("done");
  expect(await staying).toBe("done");
});

it("stops the task when everyone has left, and starts a new one", async () => {
  const share = createTaskSharer<string>();
  const leaving = new AbortController();
  const stopped = share("a", runUntilStopped, leaving.signal);
  leaving.abort();
  const next = share("a", async () => "done", signal);
  await expect(stopped).rejects.toThrow("Stopped");
  expect(await next).toBe("done");
});

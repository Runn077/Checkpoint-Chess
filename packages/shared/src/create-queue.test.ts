import { expect, it } from "vitest";
import { createQueue } from "./create-queue";

it("starts a task only after the one before it, even if that failed", async () => {
  const runNext = createQueue();
  const events: string[] = [];

  const failing = runNext(async () => {
    events.push("first starts");
    await Promise.resolve();
    events.push("first ends");
    throw new Error("No answer");
  });
  const second = runNext(async () => {
    events.push("second starts");
    return "done";
  });

  await expect(failing).rejects.toThrow("No answer");
  await expect(second).resolves.toBe("done");
  expect(events).toEqual(["first starts", "first ends", "second starts"]);
});

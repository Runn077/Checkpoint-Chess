import type { ChatMessage } from "@chess-chat/ai";
import { describe, expect, it } from "vitest";
import {
  hasUsedTool,
  MAX_STEPS_PER_REPLY,
  shouldContinueReply,
} from "./reply-steps";

type Part = ChatMessage["parts"][number];

const STEP_START: Part = { type: "step-start" };
const TEXT: Part = { type: "text", text: "Your turn.", state: "done" };
const FINISHED_CALL: Part = {
  type: "tool-playMove",
  toolCallId: "call-1",
  state: "output-available",
  input: { move: "e4" },
  output: { ok: true, value: "Played 1. e4" },
};
const FINAL_CALL: Part = {
  ...FINISHED_CALL,
  input: { move: "e5", finalMessage: "Your turn." },
};
const FAILED_CALL: Part = {
  ...FINISHED_CALL,
  output: { ok: false, error: "e4 is not legal in this position." },
};
const UNFINISHED_CALL: Part = {
  type: "tool-playMove",
  toolCallId: "call-2",
  state: "input-available",
  input: { move: "e5" },
};

function reply(...parts: Part[]): ChatMessage[] {
  return [{ id: "1", role: "assistant", parts }];
}

describe("shouldContinueReply", () => {
  it("continues once every tool has a result", () => {
    expect(shouldContinueReply(reply(STEP_START, FINISHED_CALL))).toBe(true);
  });

  it.each([
    ["a tool is still running", reply(STEP_START, UNFINISHED_CALL)],
    ["the reply ended with words", reply(STEP_START, TEXT)],
    ["there are no messages", []],
  ])("waits when %s", (_name, messages) => {
    expect(shouldContinueReply(messages)).toBe(false);
  });

  it("ends once the actions worked and the AI said its last words", () => {
    const messages = reply(STEP_START, FINISHED_CALL, FINAL_CALL);
    expect(shouldContinueReply(messages)).toBe(false);
  });

  it("continues after last words if an action failed", () => {
    const messages = reply(STEP_START, FAILED_CALL, FINAL_CALL);
    expect(shouldContinueReply(messages)).toBe(true);
  });

  it("stops at the step limit", () => {
    const steps = Array.from({ length: MAX_STEPS_PER_REPLY }, () => [
      STEP_START,
      FINISHED_CALL,
    ]).flat();
    expect(shouldContinueReply(reply(...steps))).toBe(false);
  });
});

describe("hasUsedTool", () => {
  it("is true after a tool ran, even if words follow", () => {
    expect(hasUsedTool(reply(STEP_START, FINISHED_CALL, TEXT))).toBe(true);
  });

  it("is false for a reply with only words", () => {
    expect(hasUsedTool(reply(STEP_START, TEXT))).toBe(false);
  });
});

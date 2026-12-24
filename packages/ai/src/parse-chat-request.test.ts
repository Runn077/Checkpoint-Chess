import { describe, expect, it } from "vitest";
import { parseChatRequest } from "./parse-chat-request";

const QUESTION = {
  id: "1",
  role: "user",
  parts: [{ type: "text", text: "What is a fork?" }],
};

describe("parseChatRequest", () => {
  it("accepts a conversation", async () => {
    expect(await parseChatRequest({ messages: [QUESTION] })).toEqual({
      ok: true,
      value: [QUESTION],
    });
  });

  it.each([
    ["a body that isn't JSON", null],
    ["a body without messages", {}],
    ["an empty conversation", { messages: [] }],
    ["a message without parts", { messages: [{ id: "1", role: "user" }] }],
  ])("rejects %s", async (_name, body) => {
    expect(await parseChatRequest(body)).toMatchObject({ ok: false });
  });
});

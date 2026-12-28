import type { ChatMessage } from "@checkpoint-chess/ai";
import { describe, expect, it } from "vitest";
import { chatEntries } from "./chat-entries";

function message(id: string, role: ChatMessage["role"], text: string) {
  return { id, role, parts: [{ type: "text", text }] } satisfies ChatMessage;
}

function note(messageCount: number, text: string) {
  return { messageCount, parts: [{ kind: "action", text } as const] };
}

const MESSAGES = [
  message("1", "user", "Practice"),
  message("2", "assistant", "Your move"),
  message("3", "user", "Why?"),
];

describe("chatEntries", () => {
  it("keeps notes after the message they followed, as one block", () => {
    const entries = chatEntries(MESSAGES, [
      note(2, "First"),
      note(2, "Second"),
    ]);
    expect(entries.map(({ parts }) => parts.map(({ text }) => text))).toEqual([
      ["Practice"],
      ["Your move"],
      ["First", "Second"],
      ["Why?"],
    ]);
  });

  it("leaves out a message without words", () => {
    const entries = chatEntries([message("1", "assistant", "")], []);
    expect(entries).toEqual([]);
  });
});

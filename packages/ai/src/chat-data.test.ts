import { convertToModelMessages } from "ai";
import { describe, expect, it } from "vitest";
import { describeChatData } from "./chat-data";
import type { ChatMessage } from "./tools";

describe("describeChatData", () => {
  it("tells the AI what the user played, next to their words", async () => {
    const message: ChatMessage = {
      id: "1",
      role: "user",
      parts: [
        { type: "data-boardMoves", data: { moves: ["Nf3"] } },
        { type: "text", text: "Make a move" },
      ],
    };
    const [modelMessage] = await convertToModelMessages<ChatMessage>(
      [message],
      {
        convertDataPart: (part) => ({
          type: "text",
          text: describeChatData(part),
        }),
      },
    );
    expect(modelMessage?.content).toEqual([
      {
        type: "text",
        text: "Since your last reply, the user played on the board: Nf3",
      },
      { type: "text", text: "Make a move" },
    ]);
  });
});

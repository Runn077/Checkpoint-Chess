import { convertToModelMessages } from "ai";
import { describe, expect, it } from "vitest";
import { describeChatData } from "./chat-data";
import type { ChatMessage } from "./tools";

describe("describeChatData", () => {
  it("tells the AI what the user changed, next to their words", async () => {
    const message: ChatMessage = {
      id: "1",
      role: "user",
      parts: [
        {
          type: "data-boardChanges",
          data: { takenBack: ["Nf3"], played: ["Nc3"] },
        },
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
        text: "Since your last reply, the user changed the board.\nMoves taken back: Nf3\nMoves played: Nc3",
      },
      { type: "text", text: "Make a move" },
    ]);
  });
});

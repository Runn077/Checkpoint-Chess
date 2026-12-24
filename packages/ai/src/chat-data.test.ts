import { convertToModelMessages } from "ai";
import { describe, expect, it } from "vitest";
import { describeChatData } from "./chat-data";
import type { ChatMessage } from "./tools";

describe("describeChatData", () => {
  it("tells the AI what changed and which moves Stockfish chose", async () => {
    const message: ChatMessage = {
      id: "1",
      role: "user",
      parts: [
        {
          type: "data-boardChanges",
          data: {
            takenBack: [{ san: "Nf3", isAiMove: false }],
            played: [
              { san: "Nc3", isAiMove: false },
              { san: "e5", isAiMove: true },
            ],
          },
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
        text: "Since your last reply, the board changed.\nMoves the user took back: Nf3\nMoves played: Nc3 e5 (Stockfish)",
      },
      { type: "text", text: "Make a move" },
    ]);
  });
});

import { STARTING_FEN } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { parseChatRequest } from "./parse-chat-request";

const BOARD = {
  fen: STARTING_FEN,
  moves: [],
  aiSide: "none",
  isAiPaused: false,
};
const QUESTION = {
  id: "1",
  role: "user",
  parts: [{ type: "text", text: "What is a fork?" }],
};

function playMoveReply(input: unknown) {
  return {
    id: "2",
    role: "assistant",
    parts: [
      {
        type: "tool-playMove",
        toolCallId: "call-1",
        state: "output-available",
        input,
        output: { ok: true, value: "Played 1. e4" },
      },
    ],
  };
}

describe("parseChatRequest", () => {
  it("accepts a conversation and describes the position", async () => {
    const messages = [QUESTION, playMoveReply({ move: "e4" })];
    expect(await parseChatRequest({ messages, board: BOARD })).toMatchObject({
      ok: true,
      value: { messages, board: BOARD, position: { turn: "White" } },
    });
  });

  it.each([
    ["a body that isn't JSON", null],
    ["a body without messages", { board: BOARD }],
    ["a body without a board", { messages: [QUESTION] }],
    ["an empty conversation", { messages: [], board: BOARD }],
    [
      "a message without parts",
      { messages: [{ id: "1", role: "user" }], board: BOARD },
    ],
    [
      "an invalid position",
      { messages: [QUESTION], board: { ...BOARD, fen: "nonsense" } },
    ],
    [
      "an unknown side for the AI",
      { messages: [QUESTION], board: { ...BOARD, aiSide: "red" } },
    ],
    [
      "board moves in the wrong form",
      {
        messages: [
          {
            ...QUESTION,
            parts: [
              {
                type: "data-boardChanges",
                data: { takenBack: [], played: "e4" },
              },
            ],
          },
        ],
        board: BOARD,
      },
    ],
    [
      "a tool call with the wrong input",
      { messages: [QUESTION, playMoveReply({ move: 4 })], board: BOARD },
    ],
  ])("rejects %s", async (_name, body) => {
    expect(await parseChatRequest(body)).toMatchObject({ ok: false });
  });
});

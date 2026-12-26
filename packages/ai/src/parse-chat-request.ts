import {
  describePosition,
  type PositionDescription,
  type Result,
} from "@checkpoint-chess/chess-core";
import { safeValidateUIMessages } from "ai";
import { z } from "zod";
import { type BoardState, boardStateSchema } from "./board-state";
import { chatDataSchemas } from "./chat-data";
import { type ChatMessage, tools } from "./tools";

const chatRequestSchema = z.object({
  messages: z.array(z.unknown()),
  board: boardStateSchema,
});

export type ChatRequest = {
  messages: ChatMessage[];
  board: BoardState;
  position: PositionDescription;
};

/** Checks what the browser sent before any of it reaches the AI. */
export async function parseChatRequest(
  body: unknown,
): Promise<Result<ChatRequest>> {
  const request = chatRequestSchema.safeParse(body);
  if (!request.success) return { ok: false, error: request.error.message };

  const { board } = request.data;
  const position = describePosition(board.fen);
  if (!position.ok) return position;

  const messages = await safeValidateUIMessages<ChatMessage>({
    messages: request.data.messages,
    tools,
    dataSchemas: chatDataSchemas,
  });
  if (!messages.success) return { ok: false, error: messages.error.message };

  return {
    ok: true,
    value: { messages: messages.data, board, position: position.value },
  };
}

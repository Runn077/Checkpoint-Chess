import type { ChatMessage } from "@chess-chat/ai";

/**
 * The person's words, plus the moves they played on the board since the AI's
 * last reply. Without those, the AI can take a move for a mistake and undo it.
 */
export function createUserMessage(
  text: string,
  newMoves: string[],
): Pick<ChatMessage, "role" | "parts"> {
  const words = { type: "text", text } as const;
  return {
    role: "user",
    parts:
      newMoves.length > 0
        ? [{ type: "data-boardMoves", data: { moves: newMoves } }, words]
        : [words],
  };
}

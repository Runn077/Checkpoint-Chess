import type { ChatData, ChatMessage } from "@checkpoint-chess/ai";

/**
 * The person's words, plus what changed on the board since the AI's last
 * reply. Without that, the AI can take a change for a mistake and reverse it.
 */
export function createUserMessage(
  text: string,
  changes: ChatData["boardChanges"],
): Pick<ChatMessage, "role" | "parts"> {
  const hasChanges = changes.takenBack.length > 0 || changes.played.length > 0;
  const words = { type: "text", text } as const;
  return {
    role: "user",
    parts: hasChanges
      ? [{ type: "data-boardChanges", data: changes }, words]
      : [words],
  };
}

import type { ChatMessage } from "@checkpoint-chess/ai";
import { type VisiblePart, visibleParts } from "./message-parts";

/** What the app itself says in the chat. The AI never receives it. */
export type ChatNote = {
  /** How many messages there were when it was added, so it stays in place. */
  messageCount: number;
  parts: VisiblePart[];
};

/** One block in the chat: a message, or the notes that follow it. */
export type ChatEntry = {
  id: string;
  isFromUser: boolean;
  parts: VisiblePart[];
};

/** The messages in order, with the app's notes where they were added. */
export function chatEntries(
  messages: ChatMessage[],
  notes: ChatNote[],
): ChatEntry[] {
  const entries = messages.flatMap((message, index) => [
    {
      id: message.id,
      isFromUser: message.role === "user",
      parts: visibleParts(message),
    },
    {
      id: `notes-${message.id}`,
      isFromUser: false,
      parts: notes
        .filter(({ messageCount }) => messageCount === index + 1)
        .flatMap(({ parts }) => parts),
    },
  ]);
  // The AI's message exists before its first words arrive.
  return entries.filter(({ parts }) => parts.length > 0);
}

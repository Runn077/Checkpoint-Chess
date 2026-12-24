import { z } from "zod";

/**
 * Why the AI couldn't reply. The server sends one of these instead of the
 * technical details, and the chat turns it into a message.
 */
const chatErrorCodeSchema = z.enum([
  "missing-key",
  "invalid-key",
  "rate-limited",
  "daily-limit",
  "busy",
  "failed",
]);

export type ChatErrorCode = z.infer<typeof chatErrorCodeSchema>;

/** Reads a code sent by the server. Anything else, such as a lost connection, is "failed". */
export function parseChatErrorCode(text: string): ChatErrorCode {
  const result = chatErrorCodeSchema.safeParse(text);
  return result.success ? result.data : "failed";
}

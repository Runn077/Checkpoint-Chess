import type { Result } from "@chess-chat/chess-core";
import { safeValidateUIMessages, type UIMessage } from "ai";
import { z } from "zod";

const chatRequestSchema = z.object({ messages: z.array(z.unknown()) });

/** Checks what the browser sent before any of it reaches the AI. */
export async function parseChatRequest(
  body: unknown,
): Promise<Result<UIMessage[]>> {
  const request = chatRequestSchema.safeParse(body);
  if (!request.success) return { ok: false, error: request.error.message };

  const messages = await safeValidateUIMessages(request.data);
  return messages.success
    ? { ok: true, value: messages.data }
    : { ok: false, error: messages.error.message };
}

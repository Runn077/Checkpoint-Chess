import type { ChatErrorCode } from "@chess-chat/ai/chat-error";

export const ERROR_MESSAGES: Record<ChatErrorCode, string> = {
  "missing-key":
    "The AI needs an API key. Add GEMINI_API_KEY to apps/web/.env.local, then try again.",
  "invalid-key":
    "The AI service didn't accept the API key. Check GEMINI_API_KEY in apps/web/.env.local, then try again.",
  "rate-limited":
    "The free AI limit has been reached. Wait a minute, then try again. If it keeps happening, today's limit may be used up.",
  failed: "The AI couldn't reply. Check your connection, then try again.",
};

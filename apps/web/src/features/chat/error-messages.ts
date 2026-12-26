import type { ChatErrorCode } from "@checkpoint-chess/ai/chat-error";

export const ERROR_MESSAGES: Record<ChatErrorCode, string> = {
  "missing-key":
    "The AI needs an API key. Add GEMINI_API_KEY to apps/web/.env.local, then try again.",
  "invalid-key":
    "The AI service didn't accept the API key. Check GEMINI_API_KEY in apps/web/.env.local, then try again.",
  "rate-limited":
    "Too many messages for the free AI limit. Wait a minute, then try again.",
  "daily-limit":
    "Today's free AI limit is used up. It resets at midnight Pacific time. You can still move the pieces yourself.",
  busy: "The AI is busy right now. Wait a moment, then try again.",
  failed: "The AI couldn't reply. Check your connection, then try again.",
};

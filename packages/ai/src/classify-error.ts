import { APICallError, RetryError } from "ai";
import type { ChatErrorCode } from "./chat-error";

const HTTP_UNAUTHORIZED = 401;
const HTTP_FORBIDDEN = 403;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_SERVICE_UNAVAILABLE = 503;

/** Google rejects a bad key with a general 400 status, so look for its reason too. */
const GOOGLE_INVALID_KEY_REASON = "API_KEY_INVALID";

/** Google names the limit that was reached, such as GenerateRequestsPerDay. */
const GOOGLE_DAILY_LIMIT_NAME = "PerDay";

/** Works out why a call to the AI service failed. */
export function classifyError(error: unknown): ChatErrorCode {
  // The AI SDK tries again by itself first, then wraps the last failure.
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  if (!APICallError.isInstance(cause)) return "failed";

  if (cause.statusCode === HTTP_TOO_MANY_REQUESTS) {
    return cause.responseBody?.includes(GOOGLE_DAILY_LIMIT_NAME)
      ? "daily-limit"
      : "rate-limited";
  }
  if (cause.statusCode === HTTP_SERVICE_UNAVAILABLE) return "busy";
  if (
    cause.statusCode === HTTP_UNAUTHORIZED ||
    cause.statusCode === HTTP_FORBIDDEN ||
    cause.responseBody?.includes(GOOGLE_INVALID_KEY_REASON)
  ) {
    return "invalid-key";
  }
  return "failed";
}

import { parseChatRequest, replyToChat } from "@checkpoint-chess/ai";
import { IS_LLM_ENABLED } from "@checkpoint-chess/ai/llm-switch";

const HTTP_BAD_REQUEST = 400;
const HTTP_SERVICE_UNAVAILABLE = 503;

// Next.js: like app.post("/api/chat") in Express. It runs only on the server,
// so the API key never reaches the browser.
export async function POST(request: Request) {
  // Hiding the chat isn't enough, because anyone can send a request here.
  if (!IS_LLM_ENABLED) {
    return new Response("The chat is turned off.", {
      status: HTTP_SERVICE_UNAVAILABLE,
    });
  }

  // Invalid JSON becomes null, which the check below rejects.
  const body: unknown = await request.json().catch(() => null);
  const chatRequest = await parseChatRequest(body);
  if (!chatRequest.ok) {
    return new Response(chatRequest.error, { status: HTTP_BAD_REQUEST });
  }
  return replyToChat({
    ...chatRequest.value,
    abortSignal: request.signal,
  });
}

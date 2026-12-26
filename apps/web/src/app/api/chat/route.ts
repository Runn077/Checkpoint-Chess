import { parseChatRequest, replyToChat } from "@checkpoint-chess/ai";

const HTTP_BAD_REQUEST = 400;

// Next.js: like app.post("/api/chat") in Express. It runs only on the server,
// so the API key never reaches the browser.
export async function POST(request: Request) {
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

import { convertToModelMessages, streamText, type UIMessage } from "ai";
import type { ChatErrorCode } from "./chat-error";
import { classifyError } from "./classify-error";
import { createModel } from "./model";
import { CHESS_PARTNER_PROMPT } from "./prompts/chess-partner";

const HTTP_SERVICE_UNAVAILABLE = 503;

type ChatReplyOptions = {
  messages: UIMessage[];
  /** Stops the AI when the person presses Stop or closes the page. */
  abortSignal: AbortSignal;
};

/** Sends the conversation to the AI and streams its reply back. */
export async function replyToChat({
  messages,
  abortSignal,
}: ChatReplyOptions): Promise<Response> {
  const model = createModel();
  if (!model.ok) {
    console.error(model.error);
    const code: ChatErrorCode = "missing-key";
    return new Response(code, { status: HTTP_SERVICE_UNAVAILABLE });
  }

  const reply = streamText({
    model: model.value,
    system: CHESS_PARTNER_PROMPT,
    messages: await convertToModelMessages(messages),
    abortSignal,
    // Logged below instead, where the error is also turned into a code.
    onError: () => {},
  });

  return reply.toUIMessageStreamResponse({
    onError: (error): ChatErrorCode => {
      console.error("The AI request failed:", error);
      return classifyError(error);
    },
  });
}

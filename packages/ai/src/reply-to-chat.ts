import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
} from "ai";
import { describeChatData } from "./chat-data";
import type { ChatErrorCode } from "./chat-error";
import { classifyError } from "./classify-error";
import { createModel } from "./model";
import type { ChatRequest } from "./parse-chat-request";
import { boardContext } from "./prompts/board-context";
import { CHESS_PARTNER_PROMPT } from "./prompts/chess-partner";
import { reportTimeout } from "./report-timeout";
import { type ChatMessage, tools } from "./tools";

const HTTP_SERVICE_UNAVAILABLE = 503;

/** How long to wait for a reply before showing an error instead. */
const REPLY_TIMEOUT_MS = 15_000;

type ChatReplyOptions = ChatRequest & {
  /** Stops the AI when the person presses Stop or closes the page. */
  abortSignal: AbortSignal;
};

/** Sends the conversation and the board to the AI and streams its reply back. */
export async function replyToChat({
  messages,
  board,
  position,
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
    system: `${CHESS_PARTNER_PROMPT}\n\n${boardContext(board, position)}`,
    messages: await convertToModelMessages<ChatMessage>(messages, {
      tools,
      convertDataPart: (part) => ({
        type: "text",
        text: describeChatData(part),
      }),
      // Pressing Stop can leave a tool call without a result, which the AI rejects.
      ignoreIncompleteToolCalls: true,
    }),
    tools,
    abortSignal,
    timeout: REPLY_TIMEOUT_MS,
    // Retrying by itself would use up the free limit and leave the person
    // waiting without knowing why. The chat has a "Try again" button instead.
    maxRetries: 0,
    // Logged below instead, where the error is also turned into a code.
    onError: () => {},
  });

  const stream = reply.toUIMessageStream({
    onError: (error): ChatErrorCode => {
      console.error("The AI request failed:", error);
      return classifyError(error);
    },
  });
  return createUIMessageStreamResponse({
    stream: stream.pipeThrough(reportTimeout(abortSignal)),
  });
}

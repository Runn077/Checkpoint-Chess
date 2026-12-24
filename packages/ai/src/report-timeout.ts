import type { UIMessageChunk } from "ai";
import type { ChatErrorCode } from "./chat-error";

/**
 * The AI SDK ends a reply that timed out as if the person had pressed Stop,
 * without an error. This turns it into one, so the chat can offer a retry.
 */
export function reportTimeout(personStopped: AbortSignal) {
  return new TransformStream<UIMessageChunk, UIMessageChunk>({
    transform(chunk, controller) {
      if (chunk.type !== "abort" || personStopped.aborted) {
        controller.enqueue(chunk);
        return;
      }
      console.error("The AI took too long to reply.");
      const errorText: ChatErrorCode = "busy";
      controller.enqueue({ type: "error", errorText });
    },
  });
}

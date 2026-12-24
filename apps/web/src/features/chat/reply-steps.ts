import type { ChatMessage } from "@chess-chat/ai";
import {
  isStaticToolUIPart,
  isToolUIPart,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import { finalMessage, hasSucceeded, type MessagePart } from "./message-parts";

/** Each step is one request to the AI, so this protects the free limit. */
export const MAX_STEPS_PER_REPLY = 5;

/**
 * Whether to send the tool results back, so the AI can finish its reply. Not
 * needed when every action worked and the AI has already said its last words.
 */
export function shouldContinueReply(messages: ChatMessage[]): boolean {
  const parts = messages.at(-1)?.parts ?? [];
  const steps = parts.filter(({ type }) => type === "step-start");
  return (
    steps.length < MAX_STEPS_PER_REPLY &&
    lastAssistantMessageIsCompleteWithToolCalls({ messages }) &&
    !isFinishedStep(parts)
  );
}

function isFinishedStep(parts: MessagePart[]): boolean {
  const lastStepStart = parts.map(({ type }) => type).lastIndexOf("step-start");
  const lastStep = parts.slice(lastStepStart + 1);
  const lastPart = lastStep.at(-1);
  return (
    lastPart !== undefined &&
    finalMessage(lastPart) !== null &&
    lastStep.filter(isToolUIPart).every(hasSucceeded)
  );
}

/** Whether the newest reply has already used a tool, such as playing a move. */
export function hasUsedTool(messages: ChatMessage[]): boolean {
  const lastMessage = messages.at(-1);
  return (
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some(
      (part) => isStaticToolUIPart(part) && part.state === "output-available",
    )
  );
}

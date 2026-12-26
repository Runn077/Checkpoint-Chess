import type { ChatMessage } from "@checkpoint-chess/ai";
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
 * needed when every action worked and the AI has already said its last words, or
 * when a tool failed in a way the AI can't correct.
 */
export function shouldContinueReply(messages: ChatMessage[]): boolean {
  const parts = messages.at(-1)?.parts ?? [];
  const steps = parts.filter(({ type }) => type === "step-start");
  return (
    steps.length < MAX_STEPS_PER_REPLY &&
    lastAssistantMessageIsCompleteWithToolCalls({ messages }) &&
    !isFinishedStep(parts) &&
    toolFailure(messages) === null
  );
}

function isFinishedStep(parts: MessagePart[]): boolean {
  const lastStep = lastStepOf(parts);
  const lastPart = lastStep.at(-1);
  return (
    lastPart !== undefined &&
    finalMessage(lastPart) !== null &&
    lastStep.filter(isToolUIPart).every(hasSucceeded)
  );
}

function lastStepOf(parts: MessagePart[]): MessagePart[] {
  const lastStepStart = parts.map(({ type }) => type).lastIndexOf("step-start");
  return parts.slice(lastStepStart + 1);
}

/** What to tell the person if a tool failed and the reply ended there. */
export function toolFailure(messages: ChatMessage[]): string | null {
  const failed = lastStepOf(replyParts(messages)).find(
    (part) => isStaticToolUIPart(part) && part.state === "output-error",
  );
  return failed && "errorText" in failed ? (failed.errorText ?? null) : null;
}

/** Whether a tool is still working, such as Stockfish choosing a move. */
export function isToolRunning(messages: ChatMessage[]): boolean {
  return replyParts(messages).some(
    (part) => isStaticToolUIPart(part) && part.state === "input-available",
  );
}

/** Whether the newest reply has already used a tool, such as playing a move. */
export function hasUsedTool(messages: ChatMessage[]): boolean {
  return replyParts(messages).some(
    (part) => isStaticToolUIPart(part) && part.state === "output-available",
  );
}

/** The newest reply, or nothing if the person wrote last. */
function replyParts(messages: ChatMessage[]): MessagePart[] {
  const lastMessage = messages.at(-1);
  return lastMessage?.role === "assistant" ? lastMessage.parts : [];
}

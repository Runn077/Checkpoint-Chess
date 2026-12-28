import type { ChatMessage } from "@checkpoint-chess/ai";
import { isStaticToolUIPart, isTextUIPart } from "ai";

export type MessagePart = ChatMessage["parts"][number];

export type VisiblePart = { kind: "text" | "action"; text: string };

/** What to show for a message: its words, and what each tool did. */
export function visibleParts({ parts }: ChatMessage): VisiblePart[] {
  const visible = parts.map(visiblePart).filter((part) => part !== null);

  // Last words only count at the end. The AI may add them to earlier actions.
  const lastPart = parts.at(-1);
  const lastWords = lastPart ? finalMessage(lastPart) : null;
  return lastWords ? [...visible, { kind: "text", text: lastWords }] : visible;
}

/** Whether words are the newest thing in a message, so nothing seems pending. */
export function endsWithText(message: ChatMessage): boolean {
  return visibleParts(message).at(-1)?.kind === "text";
}

/** Whether a tool ran and did what the AI asked. */
export function hasSucceeded(part: MessagePart): boolean {
  return actionResult(part) !== null;
}

/** What the AI wanted to say after an action, if the action worked. */
export function finalMessage(part: MessagePart): string | null {
  if (!isStaticToolUIPart(part) || !hasSucceeded(part)) return null;
  const { input } = part;
  // Not every tool takes last words.
  if (!input || !("finalMessage" in input)) return null;
  return input.finalMessage?.trim() || null;
}

function visiblePart(part: MessagePart): VisiblePart | null {
  if (isTextUIPart(part)) {
    return part.text === "" ? null : { kind: "text", text: part.text };
  }
  // Failed tool calls stay hidden, because the AI reads the error and responds.
  const result = actionResult(part);
  return result === null ? null : { kind: "action", text: result };
}

function actionResult(part: MessagePart): string | null {
  return isStaticToolUIPart(part) &&
    part.state === "output-available" &&
    part.output.ok
    ? part.output.value
    : null;
}

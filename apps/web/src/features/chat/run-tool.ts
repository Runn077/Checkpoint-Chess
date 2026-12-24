import type { ChatTools, ToolHandlers } from "@chess-chat/ai";

/** Runs the handler that matches a tool call from the AI. */
export function runTool<Name extends keyof ChatTools>(
  handlers: ToolHandlers,
  name: Name,
  input: ChatTools[Name]["input"],
) {
  return handlers[name](input);
}

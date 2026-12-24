import type { InferUITools, UIDataTypes, UIMessage } from "ai";
import { playMove } from "./play-move";
import { resetBoard } from "./reset-board";
import type { ToolResult } from "./tool-result";
import { undoMove } from "./undo-move";

/**
 * Everything the AI can do. They have no `execute` function because the board
 * lives in the browser, so the browser runs them with a ToolHandlers object.
 */
export const tools = { playMove, undoMove, resetBoard };

export type ChatTools = InferUITools<typeof tools>;

/** A chat message that can include calls to our tools. */
export type ChatMessage = UIMessage<unknown, UIDataTypes, ChatTools>;

/** The function that does each tool's work. */
export type ToolHandlers = {
  [Name in keyof ChatTools]: (input: ChatTools[Name]["input"]) => ToolResult;
};

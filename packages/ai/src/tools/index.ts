import type { InferUITools, UIMessage } from "ai";
import type { ChatData } from "../chat-data";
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

/** A chat message that can include our data and calls to our tools. */
export type ChatMessage = UIMessage<unknown, ChatData, ChatTools>;

/** The function that does each tool's work. */
export type ToolHandlers = {
  [Name in keyof ChatTools]: (input: ChatTools[Name]["input"]) => ToolResult;
};

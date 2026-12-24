import { tool } from "ai";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const resetBoard = tool({
  description:
    "Clear the current game and set up the starting position. This can't be undone, so use it only when the user asks for a new game or a reset.",
  inputSchema: toolInput({}),
  outputSchema: toolResultSchema,
});

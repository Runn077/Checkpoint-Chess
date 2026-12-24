import { tool } from "ai";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const undoMove = tool({
  description:
    "Take back the last move on the board, whichever side played it. If you play one side, this also takes back your reply, so that it is the user's turn again. To go back further, call this again.",
  inputSchema: toolInput({}),
  outputSchema: toolResultSchema,
});

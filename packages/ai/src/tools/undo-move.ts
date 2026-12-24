import { tool } from "ai";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const undoMove = tool({
  description:
    "Take back the last move on the board, whichever side played it. To take back several moves, call this once per move.",
  inputSchema: toolInput({}),
  outputSchema: toolResultSchema,
});

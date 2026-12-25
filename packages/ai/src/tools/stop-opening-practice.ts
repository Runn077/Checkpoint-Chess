import { tool } from "ai";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const stopOpeningPractice = tool({
  description:
    "Stop the opening practice and carry on with a normal game from the current position. Resetting the board doesn't stop it.",
  inputSchema: toolInput({}),
  outputSchema: toolResultSchema,
});

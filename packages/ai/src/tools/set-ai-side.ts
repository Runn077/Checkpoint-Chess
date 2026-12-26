import { AI_SIDES } from "@checkpoint-chess/chess-core";
import { tool } from "ai";
import { z } from "zod";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const setAiSide = tool({
  description:
    "Choose which side you play. From then on, Stockfish makes that side's moves for you automatically, even if they were paused, starting after this reply if it is that side's turn.",
  inputSchema: toolInput({
    side: z
      .enum(AI_SIDES)
      .describe("The side you play. Use none to stop playing."),
  }),
  outputSchema: toolResultSchema,
});

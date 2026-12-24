import { tool } from "ai";
import { z } from "zod";
import { toolResultSchema } from "./tool-result";

export const playEngineMove = tool({
  description:
    "Let the Stockfish chess engine choose a strong move and play it. Use this when the choice of move is yours and that side isn't already played automatically. The result tells you which move it played.",
  // No finalMessage here: the AI can only comment once it knows the move.
  inputSchema: z.object({
    side: z
      .enum(["White", "Black"])
      .describe("The side to move for. It must be that side's turn."),
  }),
  outputSchema: toolResultSchema,
});

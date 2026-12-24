import { tool } from "ai";
import { z } from "zod";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const playMove = tool({
  description:
    "Play one move on the board for the side to move. To play several moves, call this once per move, in order.",
  inputSchema: toolInput({
    move: z
      .string()
      .describe("The move in standard notation, such as Nf3, O-O or e8=Q"),
  }),
  outputSchema: toolResultSchema,
});

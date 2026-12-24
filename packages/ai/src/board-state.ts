import { z } from "zod";

/** The game as the browser sends it with every chat request. */
export const boardStateSchema = z.object({
  fen: z.string(),
  /** The moves so far in standard notation, oldest first. */
  moves: z.array(z.string()),
});

export type BoardState = z.infer<typeof boardStateSchema>;

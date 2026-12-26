import { AI_SIDES } from "@checkpoint-chess/chess-core";
import { z } from "zod";
import { moveRecordSchema } from "./move-record";
import { practiceStateSchema } from "./practice-state";

/** The game as the browser sends it with every chat request. */
export const boardStateSchema = z.object({
  fen: z.string(),
  /** The moves so far, oldest first. */
  moves: z.array(moveRecordSchema),
  /** The side the AI plays by itself. */
  aiSide: z.enum(AI_SIDES),
  /** Whether the user paused those automatic moves. */
  isAiPaused: z.boolean(),
  /** Left out when the user isn't practicing an opening. */
  practice: practiceStateSchema.optional(),
});

export type BoardState = z.infer<typeof boardStateSchema>;

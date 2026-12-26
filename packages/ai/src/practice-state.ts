import type { BookProgress } from "@checkpoint-chess/chess-core";
import { z } from "zod";

const knownMovesSchema = z.array(
  z.object({ san: z.string(), label: z.string() }),
);

const bookProgressSchema: z.ZodType<BookProgress> = z.discriminatedUnion(
  "status",
  [
    z.object({
      status: z.literal("following"),
      knownMoves: knownMovesSchema,
    }),
    z.object({
      status: z.literal("left"),
      playedLabel: z.string(),
      knownMoves: knownMovesSchema,
    }),
    z.object({ status: z.literal("finished") }),
  ],
);

/** The opening the user is practicing, and how the game compares to it. */
export const practiceStateSchema = z.object({
  opening: z.string(),
  progress: bookProgressSchema,
});

export type PracticeState = z.infer<typeof practiceStateSchema>;

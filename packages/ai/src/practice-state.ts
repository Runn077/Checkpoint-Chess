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

/** How the AI's side plays during practice, in the order people see them. */
export const OPPONENT_PLAYS = ["mainLine", "commonMistakes"] as const;

export type OpponentPlay = (typeof OPPONENT_PLAYS)[number];

/** The opening the user is practicing, and how the game compares to it. */
export const practiceStateSchema = z.object({
  opening: z.string(),
  opponentPlay: z.enum(OPPONENT_PLAYS),
  progress: bookProgressSchema,
});

export type PracticeState = z.infer<typeof practiceStateSchema>;

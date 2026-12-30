import { z } from "zod";

// What the browser and the server send each other. This file has no secrets, so
// the browser may import it.

/** Where Lichess's rating groups start. Each runs up to the next one. */
export const RATING_GROUPS = [
  0, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500,
] as const;

const ratingGroupSchema = z.literal(RATING_GROUPS);

export type RatingGroup = z.infer<typeof ratingGroupSchema>;

/** The lowest and the highest rating group to count, both included. */
export const ratingRangeSchema = z
  .object({ lowest: ratingGroupSchema, highest: ratingGroupSchema })
  .refine(({ lowest, highest }) => lowest <= highest, {
    error: "The lowest rating group is above the highest.",
  });

export type RatingRange = z.infer<typeof ratingRangeSchema>;

const gameCountSchema = z.number().int().nonnegative();

export const moveStatsSchema = z.object({
  /** How many games reached the position. */
  gameCount: gameCountSchema,
  /** The moves played there, in standard notation. */
  moves: z.array(z.object({ san: z.string(), gameCount: gameCountSchema })),
});

export type MoveStats = z.infer<typeof moveStatsSchema>;

/** The answers that come with the app, by positionKey, for all ratings. */
export const savedMoveStatsSchema = z.record(z.string(), moveStatsSchema);

export type SavedMoveStats = z.infer<typeof savedMoveStatsSchema>;

/** Why a lookup failed, for the browser to explain. */
export const moveStatsProblemSchema = z.enum([
  "missing-token",
  "invalid-token",
  /** Lichess gets too many requests from all visitors together. */
  "rate-limited",
  /** This visitor asked for too much in a short time. */
  "too-many-requests",
  /** Too many visitors are waiting for an answer. */
  "busy",
  "failed",
]);

export type MoveStatsProblem = z.infer<typeof moveStatsProblemSchema>;

export type MoveStatsResult =
  { ok: true; value: MoveStats } | { ok: false; problem: MoveStatsProblem };

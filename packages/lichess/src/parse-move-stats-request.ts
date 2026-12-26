import { describePosition, type Result } from "@checkpoint-chess/chess-core";
import { z } from "zod";
import { type RatingRange, ratingRangeSchema } from "./move-stats";

const positionSchema = z.string().refine((fen) => describePosition(fen).ok, {
  error: "The position is not a valid FEN.",
});

/** Values in a URL are text, so the ratings become numbers first. */
const ratingsSchema = z
  .object({ lowest: z.coerce.number(), highest: z.coerce.number() })
  .pipe(ratingRangeSchema);

export type MoveStatsRequest = {
  fen: string;
  ratingRange: RatingRange;
};

/** Checks what the browser sent before any of it reaches Lichess. */
export function parseMoveStatsRequest(
  params: URLSearchParams,
): Result<MoveStatsRequest> {
  const fen = positionSchema.safeParse(params.get("fen"));
  if (!fen.success) return { ok: false, error: fen.error.message };

  const ratingRange = ratingsSchema.safeParse({
    // Without this, a missing rating would count as 0.
    lowest: params.get("lowest") ?? undefined,
    highest: params.get("highest") ?? undefined,
  });
  if (!ratingRange.success) {
    return { ok: false, error: ratingRange.error.message };
  }
  return { ok: true, value: { fen: fen.data, ratingRange: ratingRange.data } };
}

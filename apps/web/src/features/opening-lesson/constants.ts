import type { MoveRating } from "@checkpoint-chess/chess-core";

/** Long enough to see the person's move land before the answer comes. */
export const ANSWER_DELAY_MS = 500;

/**
 * The ratings that make a move good enough for a lesson. Good is included,
 * because two short searches of equally strong moves can differ by a few percent.
 */
export const SOUND_RATINGS: MoveRating[] = ["best", "good"];

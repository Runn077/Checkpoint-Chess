import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { shareWords } from "@/features/move-stats";

type Label = Pick<PlayedMove, "label">;

export function mistakeNote({ label }: Label, share: number): string {
  return `${label} is a common mistake: ${shareWords(share)} of players make it here. Can you find the best reply?`;
}

/** The chances to win are parts, from 0 to 1. */
export function punishedNote(
  { label }: Label,
  { from, to }: { from: number; to: number },
): string {
  return `${label} punishes the mistake. Your chance to win went from ${shareWords(from)} to ${shareWords(to)}.`;
}

export function betterReplyNote(
  { label }: Label,
  { best, now }: { best: number; now: number },
): string {
  return `There was a better reply than ${label}. Your chance to win could be ${shareWords(best)}, and now it is ${shareWords(now)}. You can undo to try again, or play on.`;
}

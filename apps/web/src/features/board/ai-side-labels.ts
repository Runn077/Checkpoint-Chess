import type { AiSide } from "@checkpoint-chess/chess-core";

/** What people see for each side the AI can play. */
export const AI_SIDE_LABELS: Record<AiSide, string> = {
  white: "White",
  black: "Black",
  both: "Both",
  none: "None",
};

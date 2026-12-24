import type { AiSide } from "@chess-chat/chess-core";

/** What people see for each side the AI can play. */
export const AI_SIDE_LABELS: Record<AiSide, string> = {
  white: "White",
  black: "Black",
  both: "Both",
  none: "None",
};

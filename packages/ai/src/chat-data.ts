import type { DataUIPart } from "ai";
import { z } from "zod";

/** Facts the app adds to a message for the AI. The chat doesn't show them. */
export const chatDataSchemas = {
  /** What the user changed on the board since the AI's last reply. */
  boardChanges: z.object({
    /** Moves the user undid, oldest first. */
    takenBack: z.array(z.string()),
    /** Moves the user then played, oldest first. */
    played: z.array(z.string()),
  }),
};

export type ChatData = {
  [Name in keyof typeof chatDataSchemas]: z.infer<
    (typeof chatDataSchemas)[Name]
  >;
};

/** Puts one of those facts into words for the AI. */
export function describeChatData({ data }: DataUIPart<ChatData>): string {
  const lines = ["Since your last reply, the user changed the board."];
  if (data.takenBack.length > 0) {
    lines.push(`Moves taken back: ${data.takenBack.join(" ")}`);
  }
  if (data.played.length > 0) {
    lines.push(`Moves played: ${data.played.join(" ")}`);
  }
  return lines.join("\n");
}

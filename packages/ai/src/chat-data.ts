import type { DataUIPart } from "ai";
import { z } from "zod";
import { describeMoves, moveRecordSchema } from "./move-record";

/** Facts the app adds to a message for the AI. The chat doesn't show them. */
export const chatDataSchemas = {
  /** What changed on the board since the AI's last reply. */
  boardChanges: z.object({
    /** Moves the user undid, oldest first. */
    takenBack: z.array(moveRecordSchema),
    /** Moves played after that by either side, oldest first. */
    played: z.array(moveRecordSchema),
  }),
};

export type ChatData = {
  [Name in keyof typeof chatDataSchemas]: z.infer<
    (typeof chatDataSchemas)[Name]
  >;
};

/** Puts one of those facts into words for the AI. */
export function describeChatData({ data }: DataUIPart<ChatData>): string {
  const lines = ["Since your last reply, the board changed."];
  if (data.takenBack.length > 0) {
    lines.push(`Moves the user took back: ${describeMoves(data.takenBack)}`);
  }
  if (data.played.length > 0) {
    lines.push(`Moves played: ${describeMoves(data.played)}`);
  }
  return lines.join("\n");
}

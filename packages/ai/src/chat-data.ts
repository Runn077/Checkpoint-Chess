import type { DataUIPart } from "ai";
import { z } from "zod";

/** Facts the app adds to a message for the AI. The chat doesn't show them. */
export const chatDataSchemas = {
  /** What the user played on the board since the AI's last reply. */
  boardMoves: z.object({ moves: z.array(z.string()).min(1) }),
};

export type ChatData = {
  [Name in keyof typeof chatDataSchemas]: z.infer<
    (typeof chatDataSchemas)[Name]
  >;
};

/** Puts one of those facts into words for the AI. */
export function describeChatData({ data }: DataUIPart<ChatData>): string {
  return `Since your last reply, the user played on the board: ${data.moves.join(" ")}`;
}

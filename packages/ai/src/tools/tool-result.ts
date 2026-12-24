import type { Result } from "@chess-chat/chess-core";
import { z } from "zod";

/**
 * What every tool returns. The value is a short line such as "Played 3. Bc4",
 * which the chat shows. The error goes back to the AI so it can correct itself.
 */
export type ToolResult = Result<string>;

export const toolResultSchema: z.ZodType<ToolResult> = z.discriminatedUnion(
  "ok",
  [
    z.object({ ok: z.literal(true), value: z.string() }),
    z.object({ ok: z.literal(false), error: z.string() }),
  ],
);

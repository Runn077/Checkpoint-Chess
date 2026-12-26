import type { Result } from "@checkpoint-chess/chess-core";
import { z } from "zod";

/**
 * What the AI gets back from a tool. The value is a short line such as "Played 3. Bc4",
 * which the chat shows. The error goes back to the AI so it can correct itself.
 */
export type ToolResult = Result<string>;

/**
 * What a handler returns: a result for the AI, or a failure that the AI can't
 * correct, such as an engine that won't start. The person sees its text with a
 * way to try again.
 */
export type ToolOutcome = ToolResult | { ok: false; failure: string };

export const toolResultSchema: z.ZodType<ToolResult> = z.discriminatedUnion(
  "ok",
  [
    z.object({ ok: z.literal(true), value: z.string() }),
    z.object({ ok: z.literal(false), error: z.string() }),
  ],
);

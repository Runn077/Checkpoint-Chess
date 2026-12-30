import { z } from "zod";

/** Anything else, including a missing setting, means off. */
const enabledSchema = z.literal("true");

/**
 * Turns every LLM feature on or off. When this is false, the server refuses
 * chat requests, so nothing reaches the AI service, and the page leaves out the
 * chat. Read it only in code that runs on the server, because the browser can't
 * see environment variables.
 */
export const IS_LLM_ENABLED: boolean = enabledSchema.safeParse(
  process.env.LLM_ENABLED,
).success;

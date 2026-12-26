import {
  createGoogleGenerativeAI,
  type GoogleGenerativeAIProviderOptions,
} from "@ai-sdk/google";
import type { Result } from "@checkpoint-chess/chess-core";
import {
  defaultSettingsMiddleware,
  type LanguageModel,
  wrapLanguageModel,
} from "ai";
import { z } from "zod";

// This is the only file that knows which AI service we use. To switch to
// another one, such as Ollama or Claude, change what createModel returns.

/**
 * A small, fast model with a free tier. The free limit counts per model, and
 * the larger gemini-helium allows only 20 requests a day.
 */
const MODEL_ID = "gemini-3.5-flash-lite";

/** Chat replies should start quickly, so keep the thinking before them short. */
const GOOGLE_OPTIONS = {
  thinkingConfig: { thinkingLevel: "low" },
} satisfies GoogleGenerativeAIProviderOptions;

const apiKeySchema = z.string().trim().min(1);

export function createModel(): Result<LanguageModel> {
  const apiKey = apiKeySchema.safeParse(process.env.GEMINI_API_KEY);
  if (!apiKey.success) {
    return { ok: false, error: "GEMINI_API_KEY is not set." };
  }

  const google = createGoogleGenerativeAI({ apiKey: apiKey.data });
  const model = wrapLanguageModel({
    model: google(MODEL_ID),
    middleware: defaultSettingsMiddleware({
      settings: { providerOptions: { google: GOOGLE_OPTIONS } },
    }),
  });
  return { ok: true, value: model };
}

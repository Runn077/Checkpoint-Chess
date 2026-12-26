import type {
  ChatTools,
  ToolContext,
  ToolHandlers,
  ToolOutcome,
} from "@checkpoint-chess/ai";

const STOPPED: ToolOutcome = { ok: false, error: "The user pressed Stop." };

/** Runs the handler that matches a tool call from the AI. It always answers. */
export async function runTool<Name extends keyof ChatTools>(
  handlers: ToolHandlers,
  name: Name,
  input: ChatTools[Name]["input"],
  context: ToolContext,
): Promise<ToolOutcome> {
  const { abortSignal } = context;
  if (abortSignal.aborted) return STOPPED;
  try {
    const outcome = await handlers[name](input, context);
    return abortSignal.aborted && !outcome.ok ? STOPPED : outcome;
  } catch (error) {
    // Without an answer, the chat would say "Thinking" forever.
    console.error(`The ${name} tool failed:`, error);
    return { ok: false, failure: "Something went wrong." };
  }
}

import type { Result } from "@checkpoint-chess/chess-core";

/** Loads the .wasm file next to it by itself. */
const ENGINE_URL = "/stockfish/stockfish-19-lite-single.js";

/** How long to wait for an answer, including the first download. */
export const ENGINE_TIMEOUT_MS = 15_000;

export type Question<Answer> = {
  commands: string[];
  /** Reads the answer from a line of output. Null if it isn't in that line. */
  parseAnswer: (line: string) => Answer | null;
  abortSignal?: AbortSignal;
  /** Called at once when the engine is shut down, so nobody uses it again. */
  onShutDown?: () => void;
};

/** Starts Stockfish in its own thread, so the board stays responsive. */
export function startEngine(): Worker {
  return new Worker(ENGINE_URL);
}

/**
 * Sends commands and waits for the answer. Ask one question at a time. Without
 * an answer it shuts the engine down, so a late one can't reach the next question.
 */
export function askEngine<Answer>(
  engine: Worker,
  { commands, parseAnswer, abortSignal, onShutDown }: Question<Answer>,
): Promise<Result<Answer>> {
  return new Promise((resolve) => {
    const listeners = new AbortController();
    const { signal } = listeners;

    function finish(result: Result<Answer>) {
      clearTimeout(timeout);
      listeners.abort();
      resolve(result);
    }

    function giveUp(error: string) {
      engine.terminate();
      onShutDown?.();
      finish({ ok: false, error });
    }

    const timeout = setTimeout(
      () => giveUp("Stockfish took too long to answer."),
      ENGINE_TIMEOUT_MS,
    );
    abortSignal?.addEventListener("abort", () => giveUp("Stopped."), {
      signal,
    });
    engine.addEventListener(
      "error",
      () => giveUp("Stockfish couldn't load, or it crashed."),
      { signal },
    );
    engine.addEventListener(
      "message",
      ({ data }: MessageEvent<unknown>) => {
        const answer = parseAnswer(String(data));
        if (answer !== null) finish({ ok: true, value: answer });
      },
      { signal },
    );

    for (const command of commands) engine.postMessage(command);
  });
}

import type { Result } from "@chess-chat/chess-core";
import { parseBestMove, searchCommands } from "./uci";

/** Loads the .wasm file next to it by itself. */
const ENGINE_URL = "/stockfish/stockfish-19-lite-single.js";

/** Long enough for a strong move, short enough to feel like a reply. */
const THINK_MS = 1_000;

/** How long to wait for an answer, including the first download. */
export const ENGINE_TIMEOUT_MS = 15_000;

/** Kept between searches, so only the first one has to load the engine. */
let worker: Worker | null = null;

/** Asks Stockfish for the best move, such as "e2e4". Run one search at a time. */
export function findBestMove(
  fen: string,
  abortSignal: AbortSignal,
): Promise<Result<string>> {
  return new Promise((resolve) => {
    // A worker runs in its own thread, so the board stays responsive.
    worker ??= new Worker(ENGINE_URL);
    const engine = worker;
    const listeners = new AbortController();
    const { signal } = listeners;

    function finish(result: Result<string>) {
      clearTimeout(timeout);
      listeners.abort();
      resolve(result);
    }

    /** Also discards the engine, so a late answer can't reach the next search. */
    function giveUp(error: string) {
      engine.terminate();
      worker = null;
      finish({ ok: false, error });
    }

    const timeout = setTimeout(
      () => giveUp("Stockfish took too long to answer."),
      ENGINE_TIMEOUT_MS,
    );
    abortSignal.addEventListener("abort", () => giveUp("Stopped."), { signal });
    engine.addEventListener(
      "error",
      () => giveUp("Stockfish couldn't load, or it crashed."),
      { signal },
    );
    engine.addEventListener(
      "message",
      ({ data }: MessageEvent<unknown>) => {
        const move = parseBestMove(String(data));
        if (move) finish({ ok: true, value: move });
      },
      { signal },
    );

    for (const command of searchCommands(fen, THINK_MS)) {
      engine.postMessage(command);
    }
  });
}

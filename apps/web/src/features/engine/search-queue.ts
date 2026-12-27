import type { Result } from "@checkpoint-chess/chess-core";
import { askEngine, type Question, startEngine } from "./ask-engine";

/**
 * An engine of its own, which starts with the first search. Searches wait for
 * each other, and one that was aborted before its turn is skipped.
 */
export function createSearchQueue() {
  let worker: Worker | null = null;
  let lastSearch: Promise<unknown> = Promise.resolve();

  function ask<Answer>(
    question: Pick<Question<Answer>, "commands" | "parseAnswer">,
  ): Promise<Result<Answer>> {
    worker ??= startEngine();
    return askEngine(worker, {
      ...question,
      onShutDown: () => {
        worker = null;
      },
    });
  }

  return function search<Answer>(
    question: Pick<Question<Answer>, "commands" | "parseAnswer">,
    abortSignal: AbortSignal,
  ): Promise<Result<Answer>> {
    // A search that has started may finish, because stopping it would mean
    // loading the engine again.
    const result = lastSearch.then(() =>
      abortSignal.aborted
        ? ({ ok: false, error: "Stopped." } as const)
        : ask(question),
    );
    lastSearch = result;
    return result;
  };
}

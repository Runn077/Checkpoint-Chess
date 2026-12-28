/**
 * Runs a task, but gives up on it after a time limit or when the caller stops
 * it, even if the task ignores its signal.
 *
 * Don't use AbortSignal.any with AbortSignal.timeout on the server instead.
 * Node 20 can clean up that timeout before it ends. A stalled request then
 * never finishes, and in a queue it blocks every request behind it.
 */
export async function withTimeLimit<T>(
  task: (signal: AbortSignal) => Promise<T>,
  limitMs: number,
  abortSignal: AbortSignal,
): Promise<T> {
  abortSignal.throwIfAborted();
  const controller = new AbortController();
  const { signal } = controller;
  const stop = () => controller.abort(abortSignal.reason);
  const timer = setTimeout(
    () => controller.abort(new Error(`No answer within ${limitMs} ms.`)),
    limitMs,
  );
  abortSignal.addEventListener("abort", stop);
  const stopped = new Promise<never>((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  });

  try {
    return await Promise.race([task(signal), stopped]);
  } finally {
    clearTimeout(timer);
    abortSignal.removeEventListener("abort", stop);
  }
}

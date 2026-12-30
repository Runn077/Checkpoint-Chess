type SharedTask<T> = {
  result: Promise<T>;
  /** How many callers still want the result. */
  callerCount: number;
  controller: AbortController;
};

/**
 * Returns a function that runs a task only once for callers who ask for the
 * same key while it's running. They all get its result. It forgets the result
 * when the task ends.
 *
 * One caller leaving doesn't stop the task for the others. It stops when
 * everyone has left.
 */
export function createTaskSharer<T>() {
  const running = new Map<string, SharedTask<T>>();

  function start(key: string, task: (signal: AbortSignal) => Promise<T>) {
    const controller = new AbortController();
    const result = task(controller.signal).finally(() => {
      forget(key, shared);
    });
    const shared: SharedTask<T> = { result, callerCount: 0, controller };
    running.set(key, shared);
    return shared;
  }

  /** A stopped task may already have been replaced by a new one. */
  function forget(key: string, shared: SharedTask<T>) {
    if (running.get(key) === shared) running.delete(key);
  }

  return async function share(
    key: string,
    task: (signal: AbortSignal) => Promise<T>,
    abortSignal: AbortSignal,
  ): Promise<T> {
    abortSignal.throwIfAborted();
    const shared = running.get(key) ?? start(key, task);
    shared.callerCount += 1;
    const leave = () => {
      shared.callerCount -= 1;
      if (shared.callerCount > 0) return;
      forget(key, shared);
      shared.controller.abort(abortSignal.reason);
    };
    abortSignal.addEventListener("abort", leave);
    try {
      return await shared.result;
    } finally {
      abortSignal.removeEventListener("abort", leave);
    }
  };
}

type QueueLimits = {
  /** How many tasks may wait in total. */
  maxWaiting: number;
  /** How many of them may belong to one caller. */
  maxWaitingPerCaller: number;
};

type QueuedTask<T> = {
  /** Who wants the task done. Callers take turns. */
  caller: string;
  task: () => Promise<T>;
  /** Gives up the place in the queue. A running task has to stop itself. */
  abortSignal: AbortSignal;
};

/** The queue has no place left, so the task never ran. */
export class QueueFullError extends Error {
  /** Whether the caller filled it alone, as opposed to all callers together. */
  constructor(readonly isCallersOwn: boolean) {
    super(isCallersOwn ? "The caller's queue is full." : "The queue is full.");
  }
}

/**
 * Returns a function that runs one task at a time. Callers take turns, so one
 * with many tasks doesn't hold up the others. It throws a QueueFullError right
 * away when too many tasks are waiting.
 *
 * A failed task doesn't stop the ones behind it.
 */
export function createFairQueue({
  maxWaiting,
  maxWaitingPerCaller,
}: QueueLimits) {
  /** Starts the waiting tasks. The caller whose turn is next comes first. */
  const waitingByCaller = new Map<string, (() => void)[]>();
  let isRunning = false;

  function countWaiting() {
    return [...waitingByCaller.values()].reduce(
      (count, waiting) => count + waiting.length,
      0,
    );
  }

  function setWaiting(caller: string, waiting: (() => void)[]) {
    if (waiting.length > 0) waitingByCaller.set(caller, waiting);
    else waitingByCaller.delete(caller);
  }

  function waitForTurn(caller: string, abortSignal: AbortSignal) {
    const waiting = waitingByCaller.get(caller) ?? [];
    if (waiting.length >= maxWaitingPerCaller) throw new QueueFullError(true);
    if (countWaiting() >= maxWaiting) throw new QueueFullError(false);

    return new Promise<void>((resolve, reject) => {
      const start = () => {
        abortSignal.removeEventListener("abort", leave);
        resolve();
      };
      const leave = () => {
        const others = waitingByCaller.get(caller) ?? [];
        setWaiting(
          caller,
          others.filter((other) => other !== start),
        );
        reject(abortSignal.reason);
      };
      abortSignal.addEventListener("abort", leave, { once: true });
      setWaiting(caller, [...waiting, start]);
    });
  }

  function startNext() {
    const [next] = waitingByCaller;
    if (!next) {
      isRunning = false;
      return;
    }
    const [caller, [start, ...rest]] = next;
    // Deleting it first puts the caller behind the others.
    waitingByCaller.delete(caller);
    setWaiting(caller, rest);
    start?.();
  }

  return async function runInTurn<T>({
    caller,
    task,
    abortSignal,
  }: QueuedTask<T>): Promise<T> {
    abortSignal.throwIfAborted();
    if (isRunning) await waitForTurn(caller, abortSignal);
    isRunning = true;
    try {
      return await task();
    } finally {
      startNext();
    }
  };
}

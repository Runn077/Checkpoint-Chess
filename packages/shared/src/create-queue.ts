/**
 * Returns a function that runs tasks one after another, in the order they came.
 * A failed task doesn't stop the ones behind it.
 */
export function createQueue() {
  let last: Promise<unknown> = Promise.resolve();

  return function runNext<T>(task: () => Promise<T>): Promise<T> {
    const result = last.then(task);
    // The caller gets the error from result. Here it only ends the wait.
    last = result.catch(() => undefined);
    return result;
  };
}

import type { RequestLog } from "./create-visitor-limit";

/** Takes a few megabytes at most. */
const MAX_VISITORS = 10_000;

/**
 * Remembers requests in the server's memory. A restart empties it, and several
 * copies of the server don't share it.
 */
export function createMemoryLog(maxVisitors = MAX_VISITORS): RequestLog {
  /** The times of each visitor's requests. The latest visitor is last. */
  const timesByVisitor = new Map<string, number[]>();

  /** Forgets visitors whose requests are all too old to count. */
  function forgetOld(windowStart: number) {
    for (const [visitor, times] of timesByVisitor) {
      if ((times.at(-1) ?? 0) > windowStart) return;
      timesByVisitor.delete(visitor);
    }
  }

  return {
    async add(visitor, { maxRequests, windowMs }) {
      const now = Date.now();
      const windowStart = now - windowMs;
      forgetOld(windowStart);

      const times = (timesByVisitor.get(visitor) ?? []).filter(
        (time) => time > windowStart,
      );
      if (times.length >= maxRequests) return false;

      // Deleting it first moves the visitor to the end.
      timesByVisitor.delete(visitor);
      timesByVisitor.set(visitor, [...times, now]);
      const [oldest] = timesByVisitor.keys();
      if (timesByVisitor.size > maxVisitors && oldest !== undefined) {
        timesByVisitor.delete(oldest);
      }
      return true;
    },
  };
}

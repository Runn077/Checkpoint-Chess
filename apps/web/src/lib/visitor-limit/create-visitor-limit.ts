import { createMemoryLog } from "./memory-log";

export type LimitSettings = {
  /** How many requests one visitor gets in any stretch of time this long. */
  maxRequests: number;
  windowMs: number;
};

/**
 * Where a limit remembers the requests. Another kind of storage, such as Redis,
 * only has to do this. Each limit needs its own.
 */
export type RequestLog = {
  /**
   * Adds a request, unless the visitor has reached the limit. A refused request
   * isn't added, so asking again doesn't make the wait longer.
   */
  add: (visitor: string, settings: LimitSettings) => Promise<boolean>;
};

/** Returns a function that says whether a visitor may make another request. */
export function createVisitorLimit(
  settings: LimitSettings,
  log: RequestLog = createMemoryLog(),
) {
  return function allowRequest(visitor: string): Promise<boolean> {
    return log.add(visitor, settings);
  };
}

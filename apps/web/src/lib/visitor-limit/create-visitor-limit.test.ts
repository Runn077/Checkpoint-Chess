import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createVisitorLimit } from "./create-visitor-limit";
import { createMemoryLog } from "./memory-log";

const SETTINGS = { maxRequests: 2, windowMs: 1000 };

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it("refuses a visitor at the limit, but not another one", async () => {
  const allow = createVisitorLimit(SETTINGS);
  expect(await allow("anna")).toBe(true);
  expect(await allow("anna")).toBe(true);
  expect(await allow("anna")).toBe(false);
  expect(await allow("ben")).toBe(true);
});

it("never allows more in any stretch of time", async () => {
  const allow = createVisitorLimit(SETTINGS);
  await allow("anna");
  vi.advanceTimersByTime(900);
  await allow("anna");
  vi.advanceTimersByTime(100);
  // Only the first request is old enough to be forgotten.
  expect(await allow("anna")).toBe(true);
  expect(await allow("anna")).toBe(false);
});

it("doesn't make the wait longer for asking again", async () => {
  const allow = createVisitorLimit(SETTINGS);
  await allow("anna");
  await allow("anna");
  vi.advanceTimersByTime(999);
  expect(await allow("anna")).toBe(false);
  vi.advanceTimersByTime(1);
  expect(await allow("anna")).toBe(true);
});

it("remembers only so many visitors, and forgets the oldest first", async () => {
  const allow = createVisitorLimit(
    { ...SETTINGS, maxRequests: 1 },
    createMemoryLog(2),
  );
  for (const visitor of ["anna", "ben", "cara"]) await allow(visitor);
  expect(await allow("cara")).toBe(false);
  expect(await allow("ben")).toBe(false);
  expect(await allow("anna")).toBe(true);
});

import { afterEach, expect, it, vi } from "vitest";
import {
  FINISHED_LIFETIME_SECONDS,
  gamesLifetimeSeconds,
  RECENT_LIFETIME_SECONDS,
} from "./chesscom-lifetime";

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ["the current month", "2026-12", "2026-12-26T12:00:00Z", false],
  ["the month before", "2026-11", "2026-12-26T12:00:00Z", true],
  ["a month that just ended", "2026-12", "2027-01-03T23:59:59Z", false],
  ["a month that ended 3 days ago", "2026-12", "2027-01-04T00:00:00Z", true],
  ["the first days of a month", "2027-01", "2027-01-02T12:00:00Z", false],
])("knows whether %s is finished", (_case, month, now, isFinished) => {
  vi.useFakeTimers({ now: new Date(now), toFake: ["Date"] });
  expect(gamesLifetimeSeconds(month)).toBe(
    isFinished ? FINISHED_LIFETIME_SECONDS : RECENT_LIFETIME_SECONDS,
  );
});

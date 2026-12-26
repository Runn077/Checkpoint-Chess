import { expect, it } from "vitest";
import { gamesLine } from "./games-line";

const ALL_LOADED = {
  count: 1943,
  timeClass: "blitz",
  days: 90,
  opening: null,
  rest: "loaded",
  problem: null,
} as const;

it.each([
  [{}, "1,943 blitz games in the last 90 days. Select one to analyze it."],
  [{ count: 0 }, "No blitz games in the last 90 days."],
  [{ count: 0, timeClass: null }, "No games in the last 90 days."],
  [
    { count: 12, opening: { side: "white", name: "French Defense" } },
    "12 blitz games facing the French Defense as White in the last 90 days. Select one to analyze it.",
  ],
  [
    { rest: "loading" },
    "Loading the rest of the last 90 days. Select one to analyze it.",
  ],
  [
    { rest: "failed", problem: "rate-limited" },
    "1,943 blitz games. Older ones are missing. Chess.com needs a short break. Wait a minute.",
  ],
] as const)("describes %j as %s", (changes, words) => {
  expect(gamesLine({ ...ALL_LOADED, ...changes })).toBe(words);
});

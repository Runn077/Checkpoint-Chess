import { expect, it } from "vitest";
import { ratingChangeWords, timeControlWords } from "./game-words";

it.each([
  ["600", "10 min"],
  ["180+2", "3+2"],
  ["30", "30 sec"],
  ["1/86400", "1 day a move"],
  ["1/259200", "3 days a move"],
  ["something new", "something new"],
])("writes the time control %s as %s", (timeControl, words) => {
  expect(timeControlWords(timeControl)).toBe(words);
});

it.each([
  [{ current: 1500, change: 36, hasEarlierGame: true }, "+36 in 30 days"],
  [{ current: 1500, change: -36, hasEarlierGame: true }, "-36 in 30 days"],
  [{ current: 1500, change: 0, hasEarlierGame: true }, "No change in 30 days"],
  [
    { current: 1500, change: null, hasEarlierGame: true },
    "Too few rated games to compare",
  ],
  [null, "No rated games"],
])("describes the rating trend %j as %s", (rating, words) => {
  expect(ratingChangeWords(rating, 30)).toBe(words);
});

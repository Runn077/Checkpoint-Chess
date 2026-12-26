import { expect, it } from "vitest";
import { timeControlWords } from "./game-words";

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

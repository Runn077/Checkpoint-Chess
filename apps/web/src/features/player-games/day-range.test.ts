import { expect, it } from "vitest";
import { coversRange, gamesWithin, parseDayRange } from "./day-range";
import { playerGame } from "./player-game-fixture";

const NOW = Date.parse("2026-12-26T12:00:00Z");

function gameEndedOn(day: string) {
  return playerGame({ id: day, endedAt: Date.parse(`${day}T12:00:00Z`) });
}

it.each([
  ["7", 7],
  ["30", 30],
  ["90", 90],
  [null, 90],
  ["365", 90],
  ["soon", 90],
])("reads the range %s as %i days", (text, days) => {
  expect(parseDayRange(text)).toBe(days);
});

it("keeps only the games within the range, in their order", () => {
  const games = ["2026-12-25", "2026-12-19", "2026-12-18", "2026-10-01"].map(
    gameEndedOn,
  );
  const idsWithin = (days: 7 | 30 | 90) =>
    gamesWithin(games, days, NOW).map(({ id }) => id);

  expect(idsWithin(7)).toEqual(["2026-12-25", "2026-12-19"]);
  expect(idsWithin(30)).toEqual(["2026-12-25", "2026-12-19", "2026-12-18"]);
  expect(idsWithin(90)).toHaveLength(4);
});

it("covers a range once a game is older than its start", () => {
  const games = ["2026-12-25", "2026-12-18"].map(gameEndedOn);
  expect(coversRange(games, 7, NOW)).toBe(true);
  expect(coversRange(games, 30, NOW)).toBe(false);
  expect(coversRange([], 7, NOW)).toBe(false);
});

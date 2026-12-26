import type { TimeClass } from "@checkpoint-chess/chesscom/player-games";
import { expect, it } from "vitest";
import { playerGame } from "./player-game-fixture";
import { mostPlayedTimeClass, pickableTimeClasses } from "./time-class";

function gamesIn(...timeClasses: TimeClass[]) {
  return timeClasses.map((timeClass) => playerGame({ timeClass }));
}

it("finds the time class with the most games", () => {
  expect(mostPlayedTimeClass(gamesIn("rapid", "blitz", "blitz"))).toBe("blitz");
});

it("finds none without games", () => {
  expect(mostPlayedTimeClass([])).toBeNull();
});

it("offers only the time classes with games, in a fixed order", () => {
  const games = gamesIn("daily", "blitz", "daily");
  expect(pickableTimeClasses(games, "rapid", true)).toEqual(["blitz", "daily"]);
});

it("offers the chosen time class while its games may still come", () => {
  const games = gamesIn("blitz");
  expect(pickableTimeClasses(games, "daily", false)).toEqual([
    "blitz",
    "daily",
  ]);
  expect(pickableTimeClasses(games, "fast", false)).toEqual(["blitz"]);
});

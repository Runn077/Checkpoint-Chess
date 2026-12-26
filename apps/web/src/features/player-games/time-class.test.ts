import type { TimeClass } from "@checkpoint-chess/chesscom/player-games";
import { expect, it } from "vitest";
import { playerGame } from "./player-game-fixture";
import { chooseTimeClass, playedTimeClasses } from "./time-class";

function playedIn(...timeClasses: TimeClass[]) {
  return playedTimeClasses(
    timeClasses.map((timeClass) => playerGame({ timeClass })),
  );
}

it("lists only the time classes with games, in a fixed order", () => {
  expect(playedIn("daily", "blitz", "daily")).toEqual([
    { timeClass: "blitz", count: 1 },
    { timeClass: "daily", count: 2 },
  ]);
});

it.each([
  ["the named one", "rapid", "rapid"],
  ["the most played one without a name", null, "blitz"],
  ["the most played one for a name without games", "bullet", "blitz"],
  ["the most played one for other text", "fast", "blitz"],
])("chooses %s", (_case, text, timeClass) => {
  expect(chooseTimeClass(playedIn("rapid", "blitz", "blitz"), text)).toBe(
    timeClass,
  );
});

it("chooses none without games", () => {
  expect(chooseTimeClass([], "blitz")).toBeNull();
});

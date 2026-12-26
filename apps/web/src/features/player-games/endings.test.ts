import { expect, it } from "vitest";
import { countEndings } from "./endings";
import { playerGame } from "./player-game-fixture";

it("counts how the games with one outcome ended", () => {
  const games = [
    playerGame({ outcome: "won", ending: "time" }),
    playerGame({ outcome: "won", ending: "checkmate" }),
    playerGame({ outcome: "won", ending: "time" }),
    playerGame({ outcome: "lost", ending: "time" }),
  ];
  expect(countEndings(games, "won")).toEqual([
    { ending: "checkmate", count: 1 },
    { ending: "resignation", count: 0 },
    { ending: "time", count: 2 },
    { ending: "abandonment", count: 0 },
  ]);
});

it("adds an ending we don't know only when a game has it", () => {
  const known = countEndings([playerGame({ outcome: "drawn" })], "won");
  expect(known.map(({ ending }) => ending)).not.toContain("other");
  expect(
    countEndings([playerGame({ outcome: "won", ending: "other" })], "won"),
  ).toContainEqual({ ending: "other", count: 1 });
});

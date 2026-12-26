import { describe, expect, it } from "vitest";
import { playerGame } from "./player-game-fixture";
import { playersOf } from "./players-of";

describe("playersOf", () => {
  it.each([
    ["white", { white: "Anna", black: "Ben" }],
    ["black", { white: "Ben", black: "Anna" }],
  ] as const)("names both sides when the player had %s", (side, names) => {
    expect(playersOf(playerGame({ side, opponent: "Ben" }), "Anna")).toEqual(
      names,
    );
  });
});
